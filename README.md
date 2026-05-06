# 📊 Issue Tracker Dashboard

A modern, responsive, and serverless dashboard for tracking mentor-reported issues. This application integrates directly with Google Sheets to provide real-time visualization of program health, track performance, and sprint progress.

![License](https://img.shields.io/github/license/Hema-anand-v/Issue-Tracker-App)
![Build Status](https://img.shields.io/github/actions/workflow/status/Hema-anand-v/Issue-Tracker-App/deploy.yml?branch=main)

## 🚀 Live Demo
Check out the live dashboard here: **[https://hema-anand-v.github.io/Issue-Tracker-App/](https://hema-anand-v.github.io/Issue-Tracker-App/)**

## ✨ Features
- **Real-time Stats**: Instant overview of total, open, and closed issues.
- **Dynamic Charts**: 
  - Issues per Program (Bar Chart)
  - Priority Distribution (Pie Chart)
  - Open vs. Closed per Track (Stacked Bar Chart)
  - Reporting Trends over time (Area Chart)
- **Advanced Filtering**: Search by mentor name or filter by Program, Track, Priority, and Status.
- **Interactive Table**: Sortable and paginated table with a slide-in detail drawer for deep dives.
- **Serverless Architecture**: Direct Google Sheets API integration—no backend server required for deployment.
- **Auto-Deployment**: Integrated with GitHub Actions for seamless CI/CD.

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite
- **Styling**: Tailwind CSS 4, Framer Motion (for animations)
- **Data Visualization**: Recharts
- **Icons**: Lucide React
- **Data Source**: Google Sheets API v4
- **CI/CD**: GitHub Actions

## 📋 Setup & Installation

### Prerequisites
- Node.js (v18+)
- A Google Cloud Project with the **Google Sheets API** enabled.
- An API Key from Google Cloud Console.

### Local Development
1. **Clone the repository**:
   ```bash
   git clone https://github.com/Hema-anand-v/Issue-Tracker-App.git
   cd Issue-Tracker-App
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   VITE_GOOGLE_API_KEY=your_google_api_key
   VITE_SPREADSHEET_ID=your_spreadsheet_id
   ```

4. **Run the app**:
   ```bash
   npm run dev
   ```

## 🌐 Deployment

This project is optimized for **GitHub Pages**. 

### 1. GitHub Secrets
Ensure the following secrets are added to your GitHub repository (**Settings > Secrets and variables > Actions**):
- `VITE_GOOGLE_API_KEY`: Your Google API Key.
- `VITE_SPREADSHEET_ID`: Your Google Spreadsheet ID.

### 2. Workflow Permissions
Ensure GitHub Actions has write permissions (**Settings > Actions > General > Workflow permissions**) to allow the `gh-pages` branch to be created.

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
Built with ❤️ by [Hema Anand V](https://github.com/Hema-anand-v)
