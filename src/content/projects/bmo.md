---
title: BMO
summary: A personal AI assistant that runs on my own hardware and keeps one conversation in sync across my computer and phone.
status: In development
order: 1
accent: aqua
technologies: [Java, Javalin, React, TypeScript, SQLite, WebSockets]
---

## One conversation, two screens

I wanted to start a conversation at my desk, pick up my phone, and carry on from the same place. I also wanted control over where the model runs and where the conversation lives. Those two goals shaped BMO into a private, self-hosted assistant.

The simplest example is a reply in progress. I can see the text as it comes in, and both devices follow the same conversation. Neither device needs to run a language model.

## From a message to a reply

The **React and TypeScript** interface handles the conversation and BMO’s animated expressions. Behind it, a **Java** application built with **Javalin** gives both devices a common backend. The backend runs on Linux in my Proxmox homelab.

- **REST APIs** give the interface a way to request data and send actions to the server.
- **WebSockets** keep a connection open so the server can push updates to connected devices as the conversation changes.
- **SQLite** keeps the conversation on disk. A single local database lets me manage persistent state without running another database service.

A local language model generates the reply. Streaming makes the first part readable while the rest is still being generated. Local speech synthesis gives BMO a voice, and the face adds another way to convey expression.

## Memory and privacy

Sync and memory solve different problems. Sync keeps the screens in agreement right now. Conversational memory lets BMO draw on earlier exchanges when responding later. I can reach the assistant remotely through private access while inference, speech synthesis, and storage stay on hardware I manage.

## Where I’m taking it

BMO can speak today. I want to add the other half of that interaction with push-to-talk voice input. I’m also interested in calendar access, proactive reminders, and controlling devices through Home Assistant.

A longer-term idea is a dedicated Raspberry Pi display or enclosure, so BMO could have a place on my desk alongside the computer and phone.
