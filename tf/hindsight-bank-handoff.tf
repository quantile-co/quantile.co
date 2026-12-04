# Keep the original provider for the final refresh before forgetting the bank.
# Remove this file after the protected Apply verifies detachment.
# tflint-ignore: terraform_unused_declarations
provider "restapi" {
  alias        = "hindsight"
  uri          = "https://api.hindsight.vectorize.io"
  bearer_token = var.hindsight_api_token
}

removed {
  from = module.hindsight.restapi_object.bank
  lifecycle {
    destroy = false
  }
}
