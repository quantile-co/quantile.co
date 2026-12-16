variable "gcp_wif_pool" {
  description = "Resource path of the existing trusted GitHub WIF pool."
  type        = string
  nullable    = false
}

variable "hindsight_api_token" {
  description = "Runtime Hindsight credential; excluded from saved plans and state."
  type        = string
  sensitive   = true
  ephemeral   = true
  nullable    = false

  validation {
    condition     = length(trimspace(var.hindsight_api_token)) > 0
    error_message = "Supply the protected Hindsight runtime credential."
  }
}
