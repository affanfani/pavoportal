# --------------------------------------
# CloudFront WAF Configuration
# Scope: CLOUDFRONT (for portal.pavoinsure.com)
# --------------------------------------

# WAF IP Set for Malicious IPs (same as regional WAF)
resource "aws_wafv2_ip_set" "cloudfront_malicious_ips" {
  name  = "${var.environment}-cloudfront-malicious-ips"
  scope = "CLOUDFRONT"

  ip_address_version = "IPV4"
  addresses          = [
    "34.45.19.246/32",    # XSS attacks from logs
    "152.32.145.205/32",  # PHPUnit RCE attempts from logs
    "151.241.119.232/32", # Credential harvesting attempts
    "107.172.163.235/32", # Credential harvesting attempts
    "77.110.110.41/32",   # PHPUnit RCE attacks
    "34.60.215.64/32",    # Path traversal attempts
    "34.63.142.255/32",   # Registration endpoint scanning
    "61.65.40.244/32",    # PHPUnit RCE and SQL injection
    "43.166.244.192/32"   # Suspicious scanning activity
  ]

  tags = {
    Environment = var.environment
    Purpose     = "CloudFront WAF"
    ManagedBy   = "Terraform"
  }
}

# CloudFront WAF Web ACL
resource "aws_wafv2_web_acl" "cloudfront" {
  name        = "${var.environment}-cloudfront-web-acl"
  description = "WAF Web ACL for CloudFront distribution protection"
  scope       = "CLOUDFRONT"  # IMPORTANT: Must be CLOUDFRONT for CloudFront distributions

  default_action {
    allow {}
  }

  # Block known malicious IPs - Priority 1
  rule {
    name     = "BlockMaliciousIPs"
    priority = 1

    action {
      block {}
    }

    statement {
      ip_set_reference_statement {
        arn = aws_wafv2_ip_set.cloudfront_malicious_ips.arn
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "BlockMaliciousIPsMetric"
      sampled_requests_enabled  = true
    }
  }

  # AWS Managed Rule - Common Rule Set
  rule {
    name     = "AWS-AWSManagedRulesCommonRuleSet"
    priority = 2

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesCommonRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "AWSManagedRulesCommonRuleSetMetric"
      sampled_requests_enabled  = true
    }
  }

  # AWS Managed Rule - Known Bad Inputs
  rule {
    name     = "AWS-AWSManagedRulesKnownBadInputsRuleSet"
    priority = 3

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesKnownBadInputsRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "AWSManagedRulesKnownBadInputsRuleSetMetric"
      sampled_requests_enabled  = true
    }
  }

  # AWS Managed Rule - SQL Database Rule Set
  rule {
    name     = "AWS-AWSManagedRulesSQLiRuleSet"
    priority = 4

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesSQLiRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "AWSManagedRulesSQLiRuleSetMetric"
      sampled_requests_enabled  = true
    }
  }

  # Block Scanner Domains (Burp Collaborator, OAST)
  rule {
    name     = "BlockScannerDomains"
    priority = 5

    action {
      block {}
    }

    statement {
      or_statement {
        statement {
          byte_match_statement {
            search_string = "burpcollaborator.net"
            field_to_match {
              all_query_arguments {}
            }
            text_transformation {
              priority = 0
              type     = "LOWERCASE"
            }
            positional_constraint = "CONTAINS"
          }
        }
        statement {
          byte_match_statement {
            search_string = "oastify.com"
            field_to_match {
              all_query_arguments {}
            }
            text_transformation {
              priority = 0
              type     = "LOWERCASE"
            }
            positional_constraint = "CONTAINS"
          }
        }
        statement {
          byte_match_statement {
            search_string = "burpcollaborator.net"
            field_to_match {
              body {
                oversize_handling = "CONTINUE"
              }
            }
            text_transformation {
              priority = 0
              type     = "LOWERCASE"
            }
            positional_constraint = "CONTAINS"
          }
        }
        statement {
          byte_match_statement {
            search_string = "oastify.com"
            field_to_match {
              body {
                oversize_handling = "CONTINUE"
              }
            }
            text_transformation {
              priority = 0
              type     = "LOWERCASE"
            }
            positional_constraint = "CONTAINS"
          }
        }
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "BlockScannerDomainsMetric"
      sampled_requests_enabled  = true
    }
  }

  # Block SQL Injection Attempts
  rule {
    name     = "BlockSQLInjectionAttacks"
    priority = 6

    action {
      block {}
    }

    statement {
      or_statement {
        statement {
          byte_match_statement {
            search_string = "xp_dirtree"
            field_to_match {
              all_query_arguments {}
            }
            text_transformation {
              priority = 0
              type     = "URL_DECODE"
            }
            text_transformation {
              priority = 1
              type     = "LOWERCASE"
            }
            positional_constraint = "CONTAINS"
          }
        }
        statement {
          byte_match_statement {
            search_string = "pg_sleep"
            field_to_match {
              all_query_arguments {}
            }
            text_transformation {
              priority = 0
              type     = "URL_DECODE"
            }
            text_transformation {
              priority = 1
              type     = "LOWERCASE"
            }
            positional_constraint = "CONTAINS"
          }
        }
        statement {
          byte_match_statement {
            search_string = "load_file"
            field_to_match {
              all_query_arguments {}
            }
            text_transformation {
              priority = 0
              type     = "URL_DECODE"
            }
            text_transformation {
              priority = 1
              type     = "LOWERCASE"
            }
            positional_constraint = "CONTAINS"
          }
        }
        statement {
          byte_match_statement {
            search_string = "waitfor delay"
            field_to_match {
              all_query_arguments {}
            }
            text_transformation {
              priority = 0
              type     = "URL_DECODE"
            }
            text_transformation {
              priority = 1
              type     = "LOWERCASE"
            }
            positional_constraint = "CONTAINS"
          }
        }
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "BlockSQLInjectionAttacksMetric"
      sampled_requests_enabled  = true
    }
  }

  # Rate-based rule for DDoS protection
  rule {
    name     = "RateLimitRule"
    priority = 7

    action {
      block {}
    }

    statement {
      rate_based_statement {
        limit              = 500  # Reduced from 2000 to block aggressive bots
        aggregate_key_type = "IP"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "RateLimitRuleMetric"
      sampled_requests_enabled  = true
    }
  }

  # Block WordPress attacks (common scanner pattern)
  rule {
    name     = "BlockWordPressAttacks"
    priority = 8

    action {
      block {}
    }

    statement {
      byte_match_statement {
        search_string = "/wp-"
        field_to_match {
          uri_path {}
        }
        text_transformation {
          priority = 0
          type     = "URL_DECODE"
        }
        positional_constraint = "CONTAINS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "BlockWordPressAttacksMetric"
      sampled_requests_enabled  = true
    }
  }

  # Block PHPUnit eval-stdin.php attacks
  rule {
    name     = "BlockPHPUnitAttacks"
    priority = 9

    action {
      block {}
    }

    statement {
      byte_match_statement {
        search_string = "eval-stdin.php"
        field_to_match {
          uri_path {}
        }
        text_transformation {
          priority = 0
          type     = "URL_DECODE"
        }
        positional_constraint = "CONTAINS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "BlockPHPUnitAttacksMetric"
      sampled_requests_enabled  = true
    }
  }

  # Geo-blocking Rule - Block High-Risk Countries
  rule {
    name     = "GeoBlockingRule"
    priority = 10

    action {
      block {}
    }

    statement {
      geo_match_statement {
        country_codes = ["CN", "RU", "KP", "IR"]  # China, Russia, North Korea, Iran
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name               = "GeoBlockingRuleMetric"
      sampled_requests_enabled  = true
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name               = "${var.environment}-cloudfront-web-acl-metric"
    sampled_requests_enabled  = true
  }

  tags = {
    Environment = var.environment
    Purpose     = "CloudFront Protection"
    ManagedBy   = "Terraform"
  }
}

# Output the WAF ARN for reference
output "cloudfront_waf_arn" {
  value       = aws_wafv2_web_acl.cloudfront.arn
  description = "ARN of the CloudFront WAF Web ACL"
}