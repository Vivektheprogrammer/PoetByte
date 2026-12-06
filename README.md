# PoetByte

[![Next.js](https://img.shields.io/badge/Next.js-14+-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![NextAuth.js](https://img.shields.io/badge/NextAuth.js-000000?style=flat-square&logo=next.js&logoColor=white)](https://next-auth.js.org/)

PoetByte is a modern poetry platform that allows users to discover, share, and provide feedback on poems. Built with a clean, minimalist interface, PoetByte creates a distraction-free environment for readers and writers alike.

> **Portfolio:** Featured on [vivekr.vercel.app](https://vivekr.vercel.app/)

![PoetByte Preview](./poetbyte/public/preview.svg)

## Features

- **Poetry Showcase**: Browse through a curated collection of poems with distraction-free typography
- **Admin Dashboard**: Create, edit, and manage published poems alongside reader feedback
- **Feedback System**: Enable readers to share thoughts and reactions directly on poems
- **Dark / Light Mode**: Switch seamlessly between light and dark reading themes
- **Responsive Design**: Optimized reading and writing experience across desktop, tablet, and mobile devices

## Tech Stack

- **Frontend**: Next.js, React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB
- **Authentication**: NextAuth.js
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A MongoDB database URI (local or MongoDB Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/Vivektheprogrammer/PoetByte.git](https://github.com/Vivektheprogrammer/PoetByte.git)
   cd PoetByte/poetbyte
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure environment variables**
   Create `poetbyte/.env.local` and add the following:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000
   ```

4. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## Deployment

For step-by-step instructions on deploying to production, refer to [deployment.md](./deployment.md).

## Contributing

Contributions are welcome! Feel free to open an issue or submit a Pull Request.

## Author

**Vivek R**
- GitHub: [@Vivektheprogrammer](https://github.com/Vivektheprogrammer)
- Portfolio: [vivekr.vercel.app](https://vivekr.vercel.app/)
