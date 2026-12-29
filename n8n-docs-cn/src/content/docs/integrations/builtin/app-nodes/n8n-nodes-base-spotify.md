---
title: "Spotify"
---


了解如何在 n8n 中使用 Spotify 节点。参考技术文档，把 Spotify 节点集成到你的工作流中。

用 Spotify 节点自动化 Spotify 中的工作，并把 Spotify 与其他应用集成。n8n 内置支持丰富的 Spotify 功能，包括获取专辑和艺人信息。

本页列出 Spotify 节点支持的操作，并提供更多资源的链接。

:::note
**凭据**

身份验证的设置指引参见 [Spotify 凭据](/integrations/builtin/credentials/spotify/)。
:::

## 操作 <a id="operations"></a>

* Album
  * Get an album by URI or ID.
  * Get a list of new album releases.
  * Get an album's tracks by URI or ID.
  * Search albums by keyword.
* Artist
  * Get an artist by URI or ID.
  * Get an artist's albums by URI or ID.
  * Get an artist's related artists by URI or ID.
  * Get an artist's top tracks by URI or ID.
  * Search artists by keyword.
* Library
  * Get the user's liked tracks.
* My Data
  * Get your followed artists.
* Player
  * Add a song to your queue.
  * Get your currently playing track.
  * Skip to your next track.
  * Pause your music.
  * Skip to your previous song.
  * Get your recently played tracks.
  * Resume playback on the current active device.
  * Set volume on the current active device.
  * Start playing a playlist, artist, or album.
* Playlist
  * Add tracks from a playlist by track and playlist URI or ID.
  * Create a new playlist.
  * Get a playlist by URI or ID.
  * Get a playlist's tracks by URI or ID.
  * Get a user's playlists.
  * Remove tracks from a playlist by track and playlist URI or ID.
  * Search playlists by keyword.
* Track
  * Get a track by its URI or ID.
  * Get audio features for a track by URI or ID.
  * Search tracks by keyword

## 模板与示例 <a id="templates-and-examples"></a>

[浏览 Spotify 节点的集成模板](https://n8n.io/integrations/spotify)或[搜索全部模板](https://n8n.io/workflows/)

### 操作不受支持时怎么办 <a id="what-to-do-if-your-operation-isnt-supported"></a>

如果此节点不支持你想执行的操作，可以使用 [HTTP Request 节点](/integrations/builtin/core-nodes/n8n-nodes-base-httprequest/)调用该服务的 API。

你可以在 HTTP Request 节点中使用为该服务创建的凭据：

1. 在 HTTP Request 节点中，选择 **Authentication** > **Predefined Credential Type**。
2. 选择你要连接的服务。
3. 选择你的凭据。

更多信息参见[自定义 API 操作](/integrations/builtin/custom-api-actions-for-existing-nodes/)。
