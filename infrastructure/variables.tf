variable "region" {
  type = string
  default = "us-east-1"
}


locals {
  tags = {
    service_name = "motivational-quotes-svc"
    environment = "dev"
    service_version = "v1.0.0"
    project_name = "Motivational Quotes"
  }
}