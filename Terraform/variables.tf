variable "portal_web_bucket_name" {

}

variable "environment" {}

variable "create_portal_web_route53_zone" {
  type = bool
}

variable "create_portal_acm" {
  type = bool
}

variable "acm_certificate_arn" { }
