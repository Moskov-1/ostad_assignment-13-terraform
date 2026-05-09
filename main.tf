# terraform/main.tf
############################################
# Docker: pull nginx image and run container
############################################

resource "docker_image" "nginx" {
  name = var.image
}

resource "docker_container" "nginx" {
  name  = var.container_name
  image = docker_image.nginx.name

  ports {
    internal = 80
    external = var.host_port
  }
}
