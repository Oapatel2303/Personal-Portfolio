---
title: Opaz’s Silver Harp
summary: A private Discord music bot that lets friends search for music and manage playback together from a shared player.
status: Private deployment
order: 2
accent: violet
technologies: [Node.js, Discord Activities, Linux]
---

## A player for friends

I built Silver Harp so my friends and I could choose music together without leaving Discord. I run it on Linux for two authorized servers. Each group has its own queue and control over what plays next.

## Two ways to control playback

Slash commands work well for a quick request. For browsing the queue or checking the current track, I wanted something everyone could see at a glance. A Discord Activity provides that shared interface inside Discord.

Both ways of interacting have to agree. When someone uses a command to change playback, the player needs to reflect that change for everyone else. Real-time synchronization keeps the interface aligned with the state the Node.js bot manages.

## Keeping the queues separate

The boundary is the Discord server. A skip in one server should never advance the other group’s queue. Silver Harp maintains independent playback queues and persists player state so the interface can reflect more than the most recent command.

## Finding a track and playing it

A search result can identify a song by its title, artist, and other metadata. That information is useful even when the provider doesn’t offer audio that the bot can play. I treat metadata resolution and playback as separate steps, so finding a match doesn’t promise a playable stream.
