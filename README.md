# BloodBridge

Build a full-stack Blood Bank Management System web application with a Python backend and database integration. The app should be formal, aesthetic, and professional, suitable for real-world medical use.

🎯 Tech Requirements:

Backend: Python (Flask or Django)

Database: MySQL or PostgreSQL

Frontend: Clean UI (HTML, CSS, Tailwind or modern framework)

API-based architecture (REST APIs for CRUD operations)

🧩 Core Features:

🔐 1. Authentication System

Login and Signup

User roles:

Admin

Donor

Receiver

Secure authentication (hashed passwords)

Session or JWT-based login

📊 2. Dashboard

Overview cards:

Total blood units available

Total donors

Active requests

Emergency alerts

Charts/graphs for blood stock trends

🩸 3. Blood Inventory Management

Store blood groups (A+, A-, B+, etc.)

Fields:

Blood group

Units available

Last updated date

Features:

Add/update/delete inventory

Auto-alert when stock is low

👤 4. Donor Management

Donor details:

Name, Age, Gender

Blood group

Phone/email

Last donation date

Features:

Add/edit/delete donor

Search donors by blood group/location

🚑 5. Blood Request System

Request form:

Patient name

Blood group needed

Units required

Hospital name

Urgency level (Normal / Emergency)

Request status:

Pending / Approved / Rejected

Admin approval system

🔎 6. Data Access & Search

Global search functionality

Filters:

Blood group

Availability

Donor list

Sort and pagination

⚙️ 7. Admin Panel

Full control over:

Users

Requests

Inventory

Activity logs

Approve/reject blood requests

🎨 UI/UX Design:

Professional medical theme (red, white, gray)

Clean typography (modern sans-serif)

Responsive design (mobile + desktop)

Sidebar navigation + top navbar

Cards, tables, and form layouts

Smooth hover effects and transitions

🧠 Database Design:

Include tables like:

Users (id, role, email, password)

Donors

BloodInventory

Requests

ActivityLogs

🔗 API Endpoints (Auto-generate):

Auth APIs (login/signup)

CRUD APIs for donors, inventory, requests

Admin control APIs

📦 Extra Features:

Notifications for urgent blood requests

Export data (CSV/PDF)

Dark mode toggle

Email alerts (optional)

🚀 Output Expectation:

Fully working project structure

Backend + frontend connected

Database schema included

Clean, modular code

Ready to run locally

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://vita-flow-net.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6203f120-f2c2-4af1-9e37-aa58bbc72f26).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
