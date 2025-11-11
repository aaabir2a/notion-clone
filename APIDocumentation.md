### **Base URL:** `http://localhost:5000/api/v1`

### **Authentication Endpoints:**

| Method | Endpoint         | Description          | Auth Required |
| ------ | ---------------- | -------------------- | ------------- |
| POST   | `/auth/register` | Register new user    | No            |
| POST   | `/auth/login`    | Login user           | No            |
| POST   | `/auth/logout`   | Logout user          | Yes           |
| POST   | `/auth/refresh`  | Refresh access token | No            |
| GET    | `/auth/me`       | Get current user     | Yes           |
| PATCH  | `/auth/profile`  | Update profile       | Yes           |

### **Workspace Endpoints:**

| Method | Endpoint                            | Description         | Auth Required     |
| ------ | ----------------------------------- | ------------------- | ----------------- |
| POST   | `/workspaces`                       | Create workspace    | Yes               |
| GET    | `/workspaces`                       | Get all workspaces  | Yes               |
| GET    | `/workspaces/:id`                   | Get workspace by ID | Yes               |
| PATCH  | `/workspaces/:id`                   | Update workspace    | Yes (Owner/Admin) |
| DELETE | `/workspaces/:id`                   | Delete workspace    | Yes (Owner)       |
| POST   | `/workspaces/:id/members`           | Add member          | Yes (Owner/Admin) |
| PATCH  | `/workspaces/:id/members/:memberId` | Update member role  | Yes (Owner)       |
| DELETE | `/workspaces/:id/members/:memberId` | Remove member       | Yes (Owner/Admin) |

### **Page Endpoints:**

| Method | Endpoint                 | Description           | Auth Required |
| ------ | ------------------------ | --------------------- | ------------- |
| POST   | `/pages`                 | Create page           | Yes           |
| GET    | `/pages?workspaceId=xxx` | Get all pages         | Yes           |
| GET    | `/pages/:id`             | Get page by ID        | Yes           |
| PATCH  | `/pages/:id`             | Update page           | Yes           |
| DELETE | `/pages/:id`             | Delete (archive) page | Yes           |
| POST   | `/pages/:id/restore`     | Restore page          | Yes           |
| POST   | `/pages/:id/duplicate`   | Duplicate page        | Yes           |

### **Block Endpoints:**

| Method | Endpoint              | Description        | Auth Required |
| ------ | --------------------- | ------------------ | ------------- |
| POST   | `/blocks`             | Create block       | Yes           |
| GET    | `/blocks?pageId=xxx`  | Get all blocks     | Yes           |
| GET    | `/blocks/:id`         | Get block by ID    | Yes           |
| PATCH  | `/blocks/:id`         | Update block       | Yes           |
| DELETE | `/blocks/:id`         | Delete block       | Yes           |
| POST   | `/blocks/bulk-update` | Bulk update blocks | Yes           |

---

## 🔌 **Socket.IO Events**

### **Client → Server:**

- `page:join` - Join a page room
- `page:leave` - Leave a page room
- `block:created` - Notify block creation
- `block:update` - Send block update
- `block:deleted` - Notify block deletion
- `block:moved` - Notify block position change
- `page:title-update` - Update page title
- `cursor:move` - Send cursor position
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator
- `presence:join` - Join presence
- `presence:leave` - Leave presence
- `presence:heartbeat` - Keep presence alive

### **Server → Client:**

- `user:joined` - User joined page
- `user:left` - User left page
- `block:created` - Block was created
- `block:updated` - Block was updated
- `block:deleted` - Block was deleted
- `block:moved` - Block was moved
- `page:title-updated` - Page title updated
- `cursor:moved` - User cursor moved
- `user:typing` - User is typing
- `user:stopped-typing` - User stopped typing
- `presence:updated` - Presence list updated
