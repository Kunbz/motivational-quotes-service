module "ecs" {
  source  = "terraform-aws-modules/ecs/aws"
  version = "6.7.0"

  cluster_name = local.tags.service_name

  default_capacity_provider_strategy = {
    FARGATE = {
      weight = 100
      base   = 20
    }
  }

  services = {

    motivational-quotes-svc = {
        cpu = 512
        memory = 1024
        desired_count = 1
        launch_type = "FARGATE"

        create_iam_role = true
        create_task_exec_iam_role = true
        create_task_exec_policy = true



        subnet_ids = module.vpc.private_subnets
        security_group_ingress_rules = {
            http = {
                from_port   = 80
                to_port     = 80
                protocol    = "tcp"
                cidr_ipv4 = "10.0.0.0/24"
            }
        }
        security_group_egress_rules = {
            all = {
            ip_protocol = "-1"
            cidr_ipv4   = "0.0.0.0/0"
            }
        }
        load_balancer = {
                service = {
                target_group_arn = module.alb.target_groups["ecs-tasks"].arn
                container_name   = "fastapi"
                container_port   = 80
                }
        }

        container_definitions = {
            fastapi = {               
                memory = 1024
                cpu = 512
                essential = true
                readonlyRootFilesystem = false

                image = "docker.io/library/nginx"
                portMappings = [
                    {
                        name = "fastapi-port"
                        containerPort = 80
                        protocol = "tcp"
                    }
                ]

                enable_cloudwatch_logging = true
                create_cloudwatch_log_group = true
                cloudwatch_log_group_name = "/aws/ecs/motivational-quotes-svc/fastapi"


            }

        }
    }
  }


  


}