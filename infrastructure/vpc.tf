# leveraging on AWS VPC module to save time in building infrastructure. In a typical Prod environment, this module should be internally controlled.

module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "6.5.0"

  name = local.tags.service_name
  cidr = "10.0.0.0/24"

  public_subnets = [ "10.0.0.0/26", "10.0.0.64/26" ]
  private_subnets = [ "10.0.0.192/26", "10.0.0.128/26" ]
  azs = [ "us-east-1a", "us-east-1b" ]

  single_nat_gateway = true
  enable_nat_gateway = true
  enable_vpn_gateway = false

}