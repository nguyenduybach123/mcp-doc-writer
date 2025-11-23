# MCP Tools Configuration

This directory contains the configuration for MCP (Model Context Protocol) tools that can be used with LLM clients.

## Available Tools

### 1. list_pages
List pages from a Notion workspace or database.

**Input:**
```json
{
  "workspaceId": "string",
  "databaseId": "string (optional)"
}
```

### 2. get_page
Get a specific Notion page with its content.

**Input:**
```json
{
  "workspaceId": "string",
  "pageId": "string"
}
```

### 3. update_page
Update a Notion page's properties or content.

**Input:**
```json
{
  "workspaceId": "string",
  "pageId": "string",
  "properties": {},
  "content": []
}
```

### 4. create_page
Create a new Notion page.

**Input:**
```json
{
  "workspaceId": "string",
  "title": "string",
  "databaseId": "string (optional)",
  "parentPageId": "string (optional)",
  "properties": {},
  "content": []
}
```

### 5. generate_doc_from_template
Generate a document from a template and create it in Notion.

**Input:**
```json
{
  "userId": "string",
  "templateId": "string",
  "title": "string",
  "variables": {}
}
```

### 6. sync_notion_metadata
Sync Notion workspace metadata (databases, pages).

**Input:**
```json
{
  "workspaceId": "string"
}
```

## Usage with MCP Client

To use these tools with an MCP-compatible LLM client, configure your client to connect to:

```
http://localhost:3000/api/mcp
```

## Example Tool Execution

```bash
curl -X POST http://localhost:3000/api/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "list_pages",
    "arguments": {
      "workspaceId": "your-workspace-id"
    }
  }'
```
