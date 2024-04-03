#----------------------------------------------
# S3 Website for Portal
#----------------------------------------------
module "portal_web" {
  source  = "terraform-aws-modules/s3-bucket/aws"
  version = "4.1.1"

  bucket = var.portal_web_bucket_name

  website = {
    index_document = "index.html"
    error_document = "error.html"
  }

  attach_policy = true
  policy        = data.aws_iam_policy_document.portal_web_bucket_policy.json


  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false

  tags = {
    Name        = "portal_web"
    Environment = var.environment
  }

}

#----------------------------------------------
# S3 Bucket Policy For Website
#----------------------------------------------
data "aws_iam_policy_document" "portal_web_bucket_policy" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${module.portal_web.s3_bucket_arn}/*"]
    principals {
      type        = "AWS"
      identifiers = ["*"]
    }
  }
}

#----------------------------------------------
# route53 DNS Zone
#----------------------------------------------

module "portal_web_route53_zone" {
  source  = "terraform-aws-modules/route53/aws//modules/zones"
  version = "2.9.0"

  create = var.create_portal_web_route53_zone

  zones = {
    "${var.portal_web_bucket_name}" = {
      comment       = "Managed by Terraform for portal web"
      force_destroy = false
      name          = var.portal_web_bucket_name
      tags = {
        Name        = "portal_web"
        Environment = var.environment
      }
    }
  }

}


#----------------------------------------------
# ACM Certificate
#----------------------------------------------
module "portal_acm" {
  source  = "terraform-aws-modules/acm/aws"
  version = "5.0.1"

  create_certificate = var.create_portal_acm

  domain_name = var.portal_web_bucket_name

  # subject_alternative_names = [
  #   "*.${var.portal_web_bucket_name}",
  #   "*.portal.pavoinsure.com"
  # ]

  zone_id = try(module.portal_web_route53_zone.route53_zone_zone_id[var.portal_web_bucket_name],null)

  validation_method = "DNS"

  wait_for_validation = false

  tags = {
    Name        = var.portal_web_bucket_name
    Terraform   = "true"
    environment = var.environment
  }
}

#----------------------------------------------
