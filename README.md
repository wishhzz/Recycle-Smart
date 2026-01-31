[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/zhKErlDQ)
# RecycleSmart

---

## What is this app about?

RecycleSmart is a mobile application developed as part of a team project.  
The app focuses on promoting recycling awareness and encouraging sustainable habits by allowing users to view, manage, and track recyclable items.

The application connects to a backend **web service (API)** to retrieve and store recycling-related data, ensuring that information persists across sessions and devices.

---

## Notable features of the app

- Clean and user-friendly interface with a sustainability-focused theme
- Integration with a backend web service
- Data stored and retrieved via RESTful API calls
- Item management features (view, edit, delete recyclable items)
- Informative UI elements to promote recycling awareness

---

## Backend Web Service

This app communicates with a backend web service using HTTP requests.  
The table below documents the available API routes used by the mobile application.

Link to Server Github:
https://github.com/OZY2/CA2_Team11_Server.git

### API Routes Documentation

| Route | HTTP Method | Description | Request Body / Parameters |
|------|------------|-------------|----------------------------|
| `/allrecyclable` | GET | Retrieves all recyclable items | None |
| `/recyclable/:id` | GET | Retrieves a single recyclable item by ID | URL param (`id`) |
| `/addrecyclable` | POST | Creates a new recyclable item | JSON body (`image`, `name`, `material`, `quantity`) |
| `/recyclable/:id` | PUT | Updates an existing recyclable item | URL param (`id`) + JSON body |
| `/recyclable/:id` | DELETE | Deletes a recyclable item | URL param (`id`) |

---

## Screenshots of the mobile app

The screenshots below showcase the key screens of the mobile application.

<div style="display: flex; gap: 16px; flex-wrap: wrap;">

  <div align="center">
    <p><b>Home Screen</b></p>
    <img src="assets/C346_CA2_1.png" width="180" />
  </div>

  <div align="center">
    <p><b>Weekly Summary</b></p>
    <img src="assets/C346_CA2_2.png" width="180" />
  </div>

  <div align="center">
    <p><b>All Collections</b></p>
    <img src="assets/C346_CA2_3.png" width="180" />
  </div>

  <div align="center">
    <p><b>Add Recyclable Item</b></p>
    <img src="assets/C346_CA2_4.png" width="180" />
  </div>

  <div align="center">
    <p><b>Edit Recyclable Item</b></p>
    <img src="assets/C346_CA2_5.png" width="180" />
  </div>

</div>


---

## Team Contributions

As this is a team project, each member’s role and contributions are documented below.

| Name   | Role | Responsibilities |
|--------|------|------------------|
| Naufal | Frontend Developer | Implemented add, edit, and delete functionality for recyclable items. Developed dynamic home screen components including live item and material counts, recycling tip card, weekly goal progress display, and the weekly summary feature. |
| Wishal | Frontend Developer & Project Management |Setting up of project, implemented navigation, styling of css for all pages, made sure the team was on track with tasks assigned and assisted with debugging.  |
| Zi Yao | Backend Developer | Made the Database and created the routes and also made the webserver I also created backup web service that runs in place incase primary fails. |


---
