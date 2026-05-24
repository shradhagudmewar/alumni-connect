const Event = require('../models/Event');

const initialEvents = [
  {icon:"🎤",title:"Alumni Talk: Career in AI",category:"Alumni Talk",date:"2026-02-10",time:"11:00",location:"Main Auditorium",speaker:"Dr. Raj Mehta",desc:"Guidance from AI professionals and deep dive into industry trends."},
  {icon:"🚀",title:"Entrepreneurship Bootcamp",category:"Workshop",date:"2026-02-15",time:"10:00",location:"Seminar Hall",speaker:"Ms. Kavita Sharma",desc:"Startup ideas & funding strategies for students."},
  {icon:"💼",title:"Placement Readiness Webinar",category:"Placement",date:"2026-02-20",time:"14:00",location:"Online (Zoom)",speaker:"HR Panel",desc:"Interview preparation and resume building tips."},
  {icon:"💻",title:"Full Stack Development Workshop",category:"Workshop",date:"2026-03-05",time:"09:30",location:"Lab 3",speaker:"Mr. Amit Patil",desc:"Hands-on coding session in React and Node.js."},
  {icon:"📊",title:"Data Science Seminar",category:"Industry",date:"2026-03-12",time:"12:00",location:"Conference Room",speaker:"Dr. Sneha Kulkarni",desc:"New trends in Data Analytics and Machine Learning."},
  {icon:"🤝",title:"Alumni Networking Meetup",category:"Meetup",date:"2026-03-18",time:"16:00",location:"Campus Garden",speaker:"Alumni Association",desc:"Connect with seniors & mentors in an informal setting."}
];

const seedEventsIfEmpty = async () => {
  try {
    const count = await Event.countDocuments();
    if (count === 0) {
      console.log('🌱 Seeding initial events...');
      await Event.insertMany(initialEvents);
      console.log('✅ Events seeded successfully');
    }
  } catch (err) {
    console.error('❌ Error seeding events:', err.message);
  }
};

module.exports = { seedEventsIfEmpty };
