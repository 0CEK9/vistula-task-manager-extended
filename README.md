# Vistula Task Manager Extended

**Student ID:** 70407  
**Deployed Application:** https://PARTNER_USERNAME.github.io/vistula-task-manager-extended/

---

## Database Structure

- **`categories`**: `id` (`BIGINT` PK), `name` (`TEXT NOT NULL`)
- **`tasks`**: `id` (`BIGINT` PK), `title` (`TEXT NOT NULL`), `description` (`TEXT`), `completed` (`BOOLEAN DEFAULT false`), `category_id` (`BIGINT` FK -> `categories.id`)

### Relationship Between `tasks` and `categories`
One-to-many (`1:N`): one category may have many tasks, while each task references one category via `category_id`.

---

## Example Supabase REST API Requests

- `GET /rest/v1/categories?select=*`
- `POST /rest/v1/categories`
- `GET /rest/v1/tasks?select=*,categories(name)`
- `GET /rest/v1/tasks?category_id=eq.1`
- `GET /rest/v1/tasks?completed=eq.false`
- `PATCH /rest/v1/tasks?id=eq.1`

---

## Team Collaboration (Pull Requests)

- **Partner's PR (added `statistics.html` to this repository):** <PASTE_PR_URL_HERE>
- **My PR (added `statistics.html` to partner's repository):** <PASTE_PR_URL_HERE>
