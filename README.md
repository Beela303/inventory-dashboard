# 📦 INVENTORY DASHBOARD (React.js, Django & PostgreSQL)

A production-ready, dark-themed Point of Sale (POS) and Inventory Management system built with **Django REST Framework (DRF)**, **JSON Web Tokens (Simple JWT)**, **PostgreSQL** (with row-level concurrent locking), and a responsive **React + Tailwind CSS** frontend.

---

## HOW THE APP WORKS

### LOGIN
![LOGIN](screenshots/login-inventory-dashboard.jpg)

### ACCOUNT
![ACCOUNT](screenshots/account-inventory-dashboard.jpg)

### CATEGORIES
![CATEGORIES](screenshots/categories-inventory-dashboard.jpg)

### CATEGORY
![CATEGORY](screenshots/category-inventory-dashboard.jpg)

### ADD CATEGORY
![ADD CATEGORY](screenshots/add-category-inventory-dashboard.jpg)

### PRODUCTS
![PRODUCTS](screenshots/products-inventory-dashboard.jpg)

### PRODUCT
![PRODUCT](screenshots/product-inventory-dashboard.jpg)

### ADD PRODUCT
![ADD PRODUCT](screenshots/add-product-inventory-dashboard.jpg)

### STOCKS
![STOCKS](screenshots/stocks-inventory-dashboard.jpg)

### ADD STOCK
![ADD STOCK](screenshots/add-stock-inventory-dashboard.jpg)

### STOCK MOVEMENTS
![STOCK MOVEMENTS](screenshots/stock-movements-inventory-dashboard.jpg)

### ADD STOCK MOVEMENT
![ADD STOCK MOVEMENT](screenshots/add-stock-movement-inventory-dashboard.jpg)

### SALES
![SALES](screenshots/sales-inventory-dashboard.jpg)

### ADD SALE
![ADD SALE](screenshots/add-sale-inventory-dashboard.jpg)

---

## 🛠️ System Architecture & File Layout

```text
inventory_dashboard/       # Root Project Directory
├── backend/             # Django Application Folder
│   ├── manage.py
│   ├── inventory_project/ # Settings & Routing Root
│   ├── accounts/        # Custom Auth & Roles App
│   ├── inventory/       # Stock tracking & Products App
│   └── sales/           # POS Checkout processing App
└── inventory_frontend/            # React Application Folder
    ├── src/
    │   ├── api.js       # Global Axios Client + Interceptors
    │   ├── App.jsx      # Navigation State Switch Engine
    │   └── components/  # Dark-Themed Modular Pages
    │       ├── Login.jsx
    │       ├── AccountPage.jsx
    │       ├── CategoriesPage.jsx
    │       ├── LowStockPage.jsx
    │       ├── ProductsPage.jsx
    │       ├── StockPage.jsx
    │       └── StockMovementsPage.jsx
    ├── package.json
    └── tailwind.config.js
```

---

## HOW TO SET THIS UP

## 🚀 Part 1: Backend Setup (Django & PostgreSQL)

### 1. Configure the PostgreSQL Database
Open **pgAdmin 4** or launch your terminal shell interface to spin up a fresh database, and assign proper ownership permissions to your database owner account to prevent schema creation permissions blocks:

```sql
-- Connect as the master 'postgres' superuser or your primary owner role
CREATE USER [username] WITH PASSWORD '[password]';
CREATE DATABASE [db_name] OWNER [username];
GRANT ALL PRIVILEGES ON DATABASE [db_name] TO [username];
```

### 2. Prepare Environment Variables
Inside your `backend/` folder root directory, create a new file named **`.env`**. This isolates database credentials and system security keys away from codebase code tracking arrays:

```env
DEBUG=True
SECRET_KEY=django-insecure-your-custom-production-safe-random-string-here

# Database Settings Matrix
DB_NAME=db_name
DB_USER=username
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
```

### 3. Connect `.env` to `settings.py`
Open `backend/inventory_project/settings.py` and modify your configuration objects to read directly from your fresh `.env` parameters using `python-dotenv`:

```python
import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(os.path.join(BASE_DIR, '.env'))

SECRET_KEY = os.getenv('SECRET_KEY')
DEBUG = os.getenv('DEBUG', 'False') == 'True'

# Databases Configuration Map
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME'),
        'USER': os.getenv('DB_USER'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT'),
    }
}
```

### 4. Initialize and Run the Backend Environment
Run the following code inside your terminal path to install packages, compile clean app blueprints, and sync data models:

```bash
cd backend

# Setup clean virtual environment environment strings
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install required dependencies
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers python-dotenv psycopg2-binary

# Compile clean initial migrations matching your custom apps and schemas
python manage.py makemigrations accounts
python manage.py makemigrations inventory
python manage.py makemigrations sales
python manage.py migrate

# Create master system account profile
python manage.py createsuperuser
python manage.py runserver
```

> ⚠️ **CRITICAL CONFIGURATION STEP**: Log into your admin dashboard at `http://127.0.0.1:8000` (or whatever your url is), navigate into your User Profile entry under the `accounts` app table, and change your dropdown role status flag manually from "cashier" to **`admin`**. This ensures you pass the view permission validations to access configuration layouts.

---

## 🎨 Part 2: Frontend Setup (React & Tailwind CSS)

### 1. Install Dependencies
Open a secondary terminal workspace, navigate inside your frontend application folder layout, and install your core web asset packages:

```bash
cd inventory_frontend
npm install
npm install axios
```

### 2. Load the Dashboard (Frontend)
Launch the client dev server to start development operations:

```bash
npm run dev
```
Open the output browser address pattern string (typically `http://localhost:5173`) to view your inventory dashboard panel screen workspace.

---

## 📊 Part 3: API DOCUMENTATION

| App Domain | HTTP Method | API URL Endpoint | Payload / URL Query Parameters | Auth & Permissions Required | Frontend Component / Action Trigger |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Auth (JWT)** | `POST` | `/api/auth/login/` | `{"username": "...", "password": "..."}` | Public (No restrictions) | `Login.jsx` (Submits credentials to establish access token session) |
| **Auth (JWT)** | `POST` | `/api/auth/refresh/` | `{"refresh": "..."}` | Public (No restrictions) | `api.js` (Interceptor automatically renews expired 60-minute tokens) |
| **Inventory** | `GET` | `/api/inventory/categories/` | `?search=text` | Authenticated (`IsAuthenticated`) | `CategoriesPage.jsx` (Displays responsive category block layout) |
| **Inventory** | `POST` | `/api/inventory/categories/` | `{"name": "...", "description": "..."}` | **Admins Only** (`userRole === "admin"`) | `CategoriesPage.jsx` (Triggered via "+ Add Category" button grid form) |
| **Inventory** | `GET` | `/api/inventory/categories/{id}/` | None | Authenticated (`IsAuthenticated`) | `CategoriesPage.jsx` (Loads detailed category panel with items list) |
| **Inventory** | `PUT` / `PATCH` | `/api/inventory/categories/{id}/` | `{"name": "...", "description": "..."}` | **Admins Only** (`userRole === "admin"`) | Django Admin / Advanced visual catalog controls |
| **Inventory** | `DELETE` | `/api/inventory/categories/{id}/` | None | **Admins Only** (`userRole === "admin"`) | Django Admin panel catalog asset management controls |
| **Inventory** | `GET` | `/api/inventory/products/` | `?search=text`<br>`?category=id` | Authenticated (`IsAuthenticated`) | `ProductsPage.jsx` & `StockMovementsPage.jsx` (Populates item dropdowns) |
| **Inventory** | `POST` | `/api/inventory/products/` | `{"sku": "...", "name": "...", "category": id, "cost_price": "...", "selling_price": "..."}` | **Admins Only** (`userRole === "admin"`) | `ProductsPage.jsx` (Triggered via "+ Add Product" creation modal) |
| **Inventory** | `GET` | `/api/inventory/products/{id}/` | None | Authenticated (`IsAuthenticated`) | `ProductsPage.jsx` (Resolves individual detail specs layout card) |
| **Inventory** | `PUT` / `PATCH` | `/api/inventory/products/{id}/` | Request Body Object | **Admins Only** (`userRole === "admin"`) | Django Admin / Live retail catalog pricing adjustments |
| **Inventory** | `DELETE` | `/api/inventory/products/{id}/` | None | **Staff Only** (`IsAdminUser` view layer) | Django Admin panel profile hard-purging controls |
| **Inventory** | `GET` | `/api/inventory/stock/` | `?search=text`<br>`?warehouse=name` | Authenticated (`IsAuthenticated`) | `StockPage.jsx` (Renders the active physical warehouse balance table) |
| **Inventory** | `GET` | `/api/inventory/stock/low-stock/` | None | Authenticated (`IsAuthenticated`) | `ProductCatalog.jsx` (Evaluates reorder thresholds to render warnings) |
| **Inventory** | `GET` | `/api/inventory/stock-movements/` | `?search=text`<br>`?movement_type=IN` | Authenticated (`IsAuthenticated`) | `StockMovementsPage.jsx` (Streams transactional auditing tables) |
| **Inventory** | `POST` | `/api/inventory/stock-movements/` | `{"product": id, "movement_type": "...", "quantity": int, "reason": "...", "warehouse": "..."}` | Authenticated (`IsAuthenticated`) | `StockMovementsPage.jsx` (Executes concurrency-locked stock tweaks) |
| **Sales** | `GET` | `/api/sales/sales/` | `?search=text` | Authenticated (`IsAuthenticated`) | `SalesPage.jsx` (Streams the multi-item retail receipt invoice book) |
| **Sales** | `POST` | `/api/sales/sales/` | `{"payment_method": "...", "notes": "...", "items": [{"product": id, "quantity": int}]}` | Authenticated (`IsAuthenticated`) | `CheckoutPOS.jsx` (Processes nested basket objects and deducts stock) |
| **Sales** | `GET` | `/api/sales/sales/{id}/` | None | Authenticated (`IsAuthenticated`) | `SalesPage.jsx` (Pulls subtotal itemization details for single orders) |

---
