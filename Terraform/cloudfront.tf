locals {
  env          = var.environment
  s3_origin_id = "${local.env}-Origin"
}


resource "aws_cloudfront_origin_access_identity" "origin_access_identity" {
  comment = local.env
}



resource "aws_cloudfront_function" "redirect_function" {
  count   = var.environment == "prod" ? 1 : 0
  name    = "${local.env}-portal-redirects"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = <<-EOF
    function handler(event) {
      var request = event.request;
      var uri = request.uri;

      // Redirect /portal/applications/create and /portal/applications/edit (including dynamic paths)
      if (uri === '/portal/applications/create' ||
          uri.startsWith('/portal/applications/create/') ||
          uri === '/portal/applications/edit' ||
          uri.startsWith('/portal/applications/edit/')) {
        return {
          statusCode: 302,
          statusDescription: 'Found',
          headers: {
            location: { value: '/portal/applications' }
          }
        };
      }

      return request;
    }
  EOF
}

resource "aws_cloudfront_distribution" "s3_distribution" {
  origin {
    domain_name = module.portal_web.s3_bucket_bucket_regional_domain_name

    origin_id = local.s3_origin_id

    s3_origin_config {
      origin_access_identity = aws_cloudfront_origin_access_identity.origin_access_identity.cloudfront_access_identity_path
    }
  }

  enabled             = true
  is_ipv6_enabled     = true
  default_root_object = "index.html"
  aliases             = [var.portal_web_bucket_name]


  default_cache_behavior {
    allowed_methods  = ["GET", "HEAD"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = local.s3_origin_id

    forwarded_values {
      query_string = false

      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https" #"https-only" #"allow-all"
    min_ttl                = 0
    default_ttl            = 3600
    max_ttl                = 86400

    dynamic "function_association" {
      for_each = var.environment == "prod" ? [1] : []
      content {
        event_type   = "viewer-request"
        function_arn = aws_cloudfront_function.redirect_function[0].arn
      }
    }
  }


  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  tags = {
    Environment = local.env
  }

  viewer_certificate {
    acm_certificate_arn      = var.acm_certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2019"
  }

  custom_error_response {
    error_code         = "403"
    response_code      = "200"
    response_page_path = "/index.html"

  }

}

