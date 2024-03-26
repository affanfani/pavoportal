#----------------------------------------------
# S3 Website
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
# S3 Bucket Policy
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

