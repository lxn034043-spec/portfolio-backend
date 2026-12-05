const mongoose = require("mongoose");
const connectToMongoDB = require("../config/db");
const Project = require("../models/project");
const Service = require("../models/service");
const Reference = require("../models/reference");

require("dotenv").config({ path: [".env", "./config/.env"] });

const projects = [
  {
    title: "ESP32 Camera Monitoring System",
    image: "/esp32.jpg",
    description: "A camera monitoring project developed using an ESP32 board and an OV3660 camera module. The project focused on camera streaming and embedded system development.",
    role: "I worked on hardware setup, Arduino IDE programming, camera configuration, and testing.",
    outcome: "Successfully created a working ESP32 camera streaming system.",
    completionYear: 2025,
    previousDescription: "A camera monitoring project using an ESP32 board and an OV3660 camera module. I worked on the hardware setup, Arduino IDE programming, camera configuration, and testing. The result was a working ESP32 camera streaming system, completed in 2025."
  },
  {
    title: "React Portfolio Website",
    image: "/portfolio-home.png",
    openImage: true,
    description: "A personal portfolio website developed using React, JavaScript, HTML, and CSS.",
    role: "I designed and developed the website, including navigation, pages, styling, and interactive components.",
    outcome: "Created a multi-page portfolio website to present my education, projects, skills, and contact information.",
    status: "In Progress",
    previousDescription: "A personal portfolio website built with React, JavaScript, HTML, and CSS. I designed and developed the navigation, pages, styling, and interactive components. The site presents my education, projects, skills, and contact information. This project is in progress."
  },
  {
    title: "Stack Data Structure Program",
    image: "/stack.png",
    imageAlt: "Python Stack Data Structure Program",
    openImage: true,
    description: "A Python programming assignment that demonstrates the basic operations of a stack data structure.",
    role: "I implemented stack operations using Python lists, including adding, viewing, and removing items from the stack.",
    outcome: "The program successfully demonstrates stack behavior, including displaying the top item, reversing a name, and handling an empty stack.",
    completionYear: 2026,
    previousDescription: "A Python programming assignment that demonstrates stack operations. I used Python lists to add, view, and remove items. The program displays the top item, reverses a name, and handles an empty stack. I completed it in 2026."
  }
];

const services = [
  { title: "Web Development", description: "I can develop simple and responsive websites using HTML, CSS, JavaScript, and React." },
  { title: "Software Development", description: "I can create basic software applications and programming solutions using Java and Python." },
  { title: "Embedded Systems Projects", description: "I have experience working with ESP32 boards, sensors, cameras, and basic embedded system development." }
];

const reference = {
  name: "Professional and Academic References",
  testimonial: "Professional and academic references are available upon request.\n\nReferences can be provided by instructors, project collaborators, or supervisors when requested."
};

async function importContent() {
  await connectToMongoDB();

  for (const { previousDescription, ...project } of projects) {
    await Project.updateOne({ title: project.title }, { $setOnInsert: project }, { upsert: true });
    const { title, image, description, ...details } = project;

    // Upgrade records from the first Assignment 4 importer by matching its exact text.
    await Project.updateOne(
      { title, description: previousDescription },
      { $set: { description } }
    );

    // Keep any fields already edited in the dashboard.
    for (const [field, value] of Object.entries({ image, ...details })) {
      await Project.updateOne({ title, [field]: { $exists: false } }, { $set: { [field]: value } });
    }
  }

  for (const service of services) {
    await Service.updateOne({ title: service.title }, { $setOnInsert: service }, { upsert: true });
  }

  await Reference.updateOne({ name: reference.name }, { $setOnInsert: reference }, { upsert: true });
  await Reference.updateOne(
    {
      name: reference.name,
      testimonial: "Professional and academic references are available upon request from instructors, project collaborators, or supervisors."
    },
    { $set: { testimonial: reference.testimonial } }
  );

  console.log("Assignment 3 portfolio content imported.");
}

importContent()
  .catch((error) => {
    console.error("Import failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
