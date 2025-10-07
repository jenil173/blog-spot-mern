require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany();
    await Post.deleteMany();
    await Comment.deleteMany();

    // Create Admin
    console.log('👤 Creating admin user...');
    const admin = await User.create({
      name: 'Admin',
      email: process.env.ADMIN_USERNAME,
      password: process.env.ADMIN_PASSWORD,
      role: 'admin',
    });

    // Create Users
    console.log('👥 Creating users...');
    const user1 = await User.create({
      name: 'Jenil',
      email: 'user1@blogspot.com',
      password: 'user123',
      role: 'user',
    });

    const user2 = await User.create({
      name: 'Ishika',
      email: 'user2@blogspot.com',
      password: 'user123',
      role: 'user',
    });

    // Create Posts
    console.log('📝 Creating posts...');
    const posts = [];

    posts.push(await Post.create({
      title: 'Getting Started with React Hooks',
      content: 'React Hooks revolutionized the way we write React components. In this comprehensive guide, we will explore useState, useEffect, and other essential hooks that make functional components powerful and elegant. Hooks allow us to use state and other React features without writing class components, making our code cleaner and more maintainable.',
      author: user1._id,
      tags: ['react', 'javascript', 'web development'],
      views: 150,
      likes: [user2._id, admin._id],
    }));

    posts.push(await Post.create({
      title: 'Understanding MongoDB Aggregation Pipeline',
      content: 'The MongoDB aggregation pipeline is a powerful framework for data transformation and analysis. This article dives deep into stages like $match, $group, $project, and $lookup. We will cover real-world examples and best practices for optimizing your queries. Learn how to leverage the full potential of MongoDB for complex data operations.',
      author: user2._id,
      tags: ['mongodb', 'database', 'backend'],
      views: 200,
      likes: [user1._id],
    }));

    posts.push(await Post.create({
      title: 'Building RESTful APIs with Node.js and Express',
      content: 'Creating robust and scalable APIs is essential for modern web applications. In this tutorial, we will build a complete REST API using Node.js and Express. Topics covered include routing, middleware, error handling, authentication with JWT, and best practices for API design. You will also learn about proper project structure and code organization.',
      author: user1._id,
      tags: ['nodejs', 'express', 'api'],
      views: 300,
      likes: [user2._id],
    }));

    posts.push(await Post.create({
      title: 'Mastering CSS Grid and Flexbox',
      content: 'Modern CSS layout techniques have transformed how we design responsive websites. CSS Grid and Flexbox are two powerful tools that every frontend developer should master. This guide covers the differences between them, when to use each, and practical examples of complex layouts. We will also explore common patterns and gotchas to avoid.',
      author: user2._id,
      tags: ['css', 'frontend', 'design'],
      views: 180,
      likes: [user1._id, admin._id],
    }));

    posts.push(await Post.create({
      title: 'Introduction to Tailwind CSS: Utility-First Design',
      content: 'Tailwind CSS has gained immense popularity for its utility-first approach to styling. Instead of writing custom CSS, you compose designs using pre-built utility classes. This article explores the philosophy behind Tailwind, its benefits, and how to set it up in your projects. We will also discuss customization options and best practices for maintaining clean markup.',
      author: user1._id,
      tags: ['tailwind', 'css', 'design'],
      views: 250,
      likes: [user2._id],
    }));

    // Create Comments
    console.log('💬 Creating comments...');
    
    await Comment.create({
      postId: posts[0]._id,
      authorId: user2._id,
      text: 'Great explanation of React Hooks! This really helped me understand useState better.',
    });

    await Comment.create({
      postId: posts[0]._id,
      authorId: admin._id,
      text: 'Excellent article! Would love to see more advanced patterns with custom hooks.',
    });

    await Comment.create({
      postId: posts[1]._id,
      authorId: user1._id,
      text: 'The aggregation pipeline examples are very practical. Thanks for sharing!',
    });

    await Comment.create({
      postId: posts[1]._id,
      authorId: admin._id,
      text: 'Nice work! Could you cover performance optimization in a future post?',
    });

    await Comment.create({
      postId: posts[2]._id,
      authorId: user2._id,
      text: 'This is exactly what I needed to learn about building APIs. Very clear and concise!',
    });

    await Comment.create({
      postId: posts[2]._id,
      authorId: admin._id,
      text: 'Well-structured tutorial. The middleware section was particularly helpful.',
    });

    await Comment.create({
      postId: posts[3]._id,
      authorId: user1._id,
      text: 'Finally understanding the difference between Grid and Flexbox! Thank you!',
    });

    await Comment.create({
      postId: posts[3]._id,
      authorId: admin._id,
      text: 'Great visual examples. Would appreciate more complex layout patterns.',
    });

    await Comment.create({
      postId: posts[4]._id,
      authorId: user2._id,
      text: 'Tailwind has completely changed my workflow. This guide is perfect for beginners!',
    });

    await Comment.create({
      postId: posts[4]._id,
      authorId: admin._id,
      text: 'Comprehensive overview of Tailwind CSS. Love the practical examples!',
    });

    console.log('✅ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - ${await User.countDocuments()} users created`);
    console.log(`   - ${await Post.countDocuments()} posts created`);
    console.log(`   - ${await Comment.countDocuments()} comments created`);
    console.log('\n🔑 Test Credentials:');
    console.log('   Admin: admin@blogspot.com / admin123');
    console.log('   User 1: user1@blogspot.com / user123');
    console.log('   User 2: user2@blogspot.com / user123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

connectDB().then(seedData);