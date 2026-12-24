---
title: "Plan your environments"
description: "Choose how your n8n instances, environments, and Git branches connect before you set up Environments."
---


Choose how your n8n instances, environments, and Git branches connect before you set up Environments.

Decide which instances promote changes, which instances apply them, and which repository and branch stand for each environment before you set anything up.

:::note
**Feature availability**

Environments are available on:

* **n8n Cloud:** Enterprise
* **Self-hosted:** Enterprise

Environments are available from n8n 2.47.0. This page covers Environments, not [Environments (Classic)](/administer/use-source-control-and-environments/), the current default source control feature.
:::

:::note
**Preview status**

Environments are in Preview and may change in future releases. Try them on test instances before you set them up for your production instances. For what Preview means, see [Understand feature availability](/administer/understand-feature-availability/#feature-maturity-preview-ga-deprecated-and-removed).
:::

## How instances and environments relate

Each instance belongs to one environment and promotes to the next. You configure this on each instance separately in **Instance settings** > **Environments**, with up to two environment configurations:

* **Apply:** the environment the instance belongs to. The instance applies changes from it.
* **Promote:** the next environment. The instance promotes changes to it.

With [Git-based promotion](/administer/environments/git-based-promotion/), each environment configuration uses a provider, repository, and branch. They don't have to match across directions or instances, and several configurations can share a provider. An instance can apply from one repository and promote to another, or use different branches of the same repository. Changes reach the next instance once they're on the branch it applies from, whether n8n commits them there directly or someone merges them in. To approve changes before they reach the branch, use [promotion reviews](/administer/environments/promotion-reviews/) with GitLab.

Name each environment after its step in your release process, such as Staging or Production. The patterns below are common setups, not the only ones.

## Development and production

![The development instance promotes to the Production environment, and the production instance applies from it](/img/Byb2QucG5n-environments-dev-prod.png)

Use this pattern when one team builds on one instance and runs workflows on another.

| Instance    | Promote changes to                               | Apply changes from                               |
| ----------- | ------------------------------------------------ | ------------------------------------------------ |
| Development | Production: repository `acme/n8n`, branch `main` | None                                             |
| Production  | None                                             | Production: repository `acme/n8n`, branch `main` |

On the development instance, add a Production promote environment configuration. On the production instance, add a Production apply environment configuration, pointing to the same repository and branch.

## Development, staging, and production

![The staging instance applies from the Staging environment and promotes to the Production environment](/img/HJvZC5wbmc-environments-dev-staging-prod.png)

Use this pattern when you test changes on a staging instance before they reach production. The staging instance has two environments: it applies changes from Staging and promotes changes to Production.

| Instance    | Promote changes to        | Apply changes from        |
| ----------- | ------------------------- | ------------------------- |
| Development | Staging: branch `staging` | None                      |
| Staging     | Production: branch `main` | Staging: branch `staging` |
| Production  | None                      | Production: branch `main` |

On the development instance, add a Staging promote environment configuration. On the staging instance, add a Staging apply and a Production promote environment configuration. On the production instance, add a Production apply environment configuration. The configurations for the same environment point to the same repository and branch.

Staging and Production can be two branches in one repository, as in the table, or branches in two repositories. Use two repositories if different teams own staging and production, or if they need different access rules on your Git host.

## Set up a new target instance

To bring your work to a new target instance for the first time, follow [Your first promotion](/administer/environments/first-promotion/). If your instances use Environments (Classic), follow [Migrate from Environments (Classic)](/administer/environments/upgrade-from-environments-classic/#migrate-from-environments-classic).

## Protect the instances that only apply

Turn on **Protected instance** on instances that only apply changes, such as production. See [Protect a production instance](/administer/environments/protect-a-production-instance/).

## Related resources

* [Environments](/administer/environments/)
* [Your first promotion](/administer/environments/first-promotion/)
* [Protect a production instance](/administer/environments/protect-a-production-instance/)
* [Promote changes](/administer/environments/promote-changes/)
* [Apply changes](/administer/environments/apply-changes/)
* [Promotion reviews](/administer/environments/promotion-reviews/)
* [Git-based promotion](/administer/environments/git-based-promotion/)
* [Known limitations](/administer/environments/known-limitations/)
* [Upgrade from Environments (Classic)](/administer/environments/upgrade-from-environments-classic/)

