# terraform/variables.tf
variable "image" {
  description = "Docker image to pull"
  type        = string
  default     = "nginx:latest"
}

variable "container_name" {
  description = "Name for the Docker container"
  type        = string
  default     = "nginx-terraform"
}

variable "host_port" {
  description = "Host port to bind to container's port 80"
  type        = number
  default     = 8080
}
