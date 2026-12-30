---
title: Personal Homelab
summary: A Proxmox mini PC where I run my applications alongside home automation and a media server.
status: Operational · Expanding
order: 3
accent: blue
technologies: [Proxmox, Debian, Tailscale]
---

## A place to run my software

I wanted BMO and Silver Harp to keep working when I closed my laptop. A mini PC running Proxmox gives me a place to deploy them and a practical reason to learn how to look after Linux services over time.

## Sharing one machine

Proxmox lets me divide the machine into virtual machines and Linux containers. A virtual machine has its own operating system and kernel. A container shares the host’s kernel and can be a lighter way to separate services.

I work with Debian, manage storage and backups, and use Tailscale for private networking. Deployment is only one part of that work. I also need to know what each service depends on when the machine starts back up.

## When the media disappeared

After a restart, Jellyfin lost access to the media library. The files were on storage that Jellyfin expected to find at a particular location. The storage mount was missing, so the application could no longer see them.

I restored the mount and Jellyfin could read the media again. That incident gave me a concrete check for future restarts. Along with checking whether a service is running, I check that it can reach the data it needs.
