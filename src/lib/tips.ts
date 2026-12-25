export type TipDifficulty = "Easy" | "Medium";

export interface HealthTip {
  id: string;
  emoji: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  rating: number;
  difficulty: TipDifficulty;
  popular: boolean;
  bullets: string[];
  guide: { title: string; text: string }[];
}

export const tips: HealthTip[] = [
  {
    id: "hydration",
    emoji: "💧",
    title: "Stay Hydrated Throughout the Day",
    description:
      "Drinking adequate water helps maintain body temperature, joint lubrication, and nutrient transport.",
    category: "General Health",
    readTime: "3 min",
    rating: 4.9,
    difficulty: "Easy",
    popular: true,
    bullets: ["Drink 8-10 glasses of water daily", "Start your day with a glass of water", "Carry a reusable bottle", "Eat water-rich fruits"],
    guide: [
      { title: "Start your morning right", text: "Drink a full glass of water within 30 minutes of waking up to rehydrate after sleep." },
      { title: "Follow the 8-10 glasses rule", text: "Aim for roughly 2-2.5 litres a day, more in hot weather or when exercising." },
      { title: "Keep water visible", text: "A reusable bottle on your desk is a simple reminder to sip throughout the day." },
      { title: "Eat your water", text: "Cucumber, watermelon, oranges and soups all contribute to your daily intake." },
      { title: "Watch your urine colour", text: "Pale yellow means you're well hydrated; dark yellow is a sign to drink more." },
    ],
  },
  {
    id: "sleep",
    emoji: "😴",
    title: "Get Quality Sleep for Better Health",
    description: "7-9 hours of quality sleep is essential for physical recovery and mental well-being.",
    category: "Sleep & Recovery",
    readTime: "5 min",
    rating: 4.8,
    difficulty: "Medium",
    popular: true,
    bullets: ["Maintain consistent sleep schedule", "Create a relaxing bedtime routine", "Limit screens before bed", "Keep your room cool and dark"],
    guide: [
      { title: "Keep a fixed schedule", text: "Go to bed and wake up at the same time every day, even on weekends." },
      { title: "Build a wind-down routine", text: "Reading, stretching or a warm shower 30 minutes before bed signals your body to rest." },
      { title: "Cut screens early", text: "Stop using phones and laptops at least an hour before sleep to protect melatonin." },
      { title: "Optimise your bedroom", text: "A cool (18-20°C), dark and quiet room helps you fall and stay asleep." },
      { title: "Mind caffeine timing", text: "Avoid coffee, tea and energy drinks after 2 pm." },
    ],
  },
  {
    id: "heart-exercise",
    emoji: "💪",
    title: "Exercise Regularly for Heart Health",
    description: "Regular physical activity strengthens your heart and improves cardiovascular health.",
    category: "Fitness",
    readTime: "4 min",
    rating: 4.7,
    difficulty: "Medium",
    popular: false,
    bullets: ["Aim for 150 minutes moderate exercise weekly", "Include both cardio and strength training", "Take the stairs", "Warm up and cool down"],
    guide: [
      { title: "Hit 150 minutes a week", text: "Brisk walking, cycling or swimming for 30 minutes, 5 days a week, is a great target." },
      { title: "Add strength twice a week", text: "Bodyweight exercises or light weights build muscle that supports heart health." },
      { title: "Move more every day", text: "Take the stairs, walk during calls, and stand up every hour." },
      { title: "Warm up and cool down", text: "5-10 minutes of gentle movement before and after protects your heart and joints." },
      { title: "Listen to your body", text: "Stop and seek help if you feel chest pain, dizziness or unusual breathlessness." },
    ],
  },
  {
    id: "balanced-diet",
    emoji: "🥗",
    title: "Eat a Balanced Diet Rich in Nutrients",
    description: "A well-balanced diet provides essential nutrients for optimal body function.",
    category: "Nutrition",
    readTime: "6 min",
    rating: 4.9,
    difficulty: "Easy",
    popular: true,
    bullets: ["Include fruits and vegetables in every meal", "Choose whole grains over refined", "Limit added sugar", "Add lean protein"],
    guide: [
      { title: "Fill half your plate with plants", text: "Vegetables and fruits provide fibre, vitamins and antioxidants." },
      { title: "Pick whole grains", text: "Brown rice, oats and whole wheat keep you full and support digestion." },
      { title: "Choose lean protein", text: "Fish, lentils, beans, eggs and chicken help repair and build tissue." },
      { title: "Limit sugar and salt", text: "Read labels and reduce processed foods, sugary drinks and salty snacks." },
      { title: "Include healthy fats", text: "Nuts, seeds, olive oil and avocado support heart and brain health." },
    ],
  },
  {
    id: "stress",
    emoji: "🧘",
    title: "Practice Stress Management Techniques",
    description: "Managing stress effectively improves both mental and physical health.",
    category: "Mental Health",
    readTime: "7 min",
    rating: 4.8,
    difficulty: "Medium",
    popular: true,
    bullets: ["Practice deep breathing exercises", "Try meditation or mindfulness", "Stay connected with others", "Take regular breaks"],
    guide: [
      { title: "Breathe deeply", text: "Try 4-7-8 breathing: inhale for 4, hold for 7, exhale for 8 seconds." },
      { title: "Meditate for 10 minutes", text: "Short daily mindfulness sessions lower stress hormones over time." },
      { title: "Stay connected", text: "Talking with friends or family is one of the strongest buffers against stress." },
      { title: "Take micro-breaks", text: "Step away from work every 60-90 minutes to stretch and reset." },
      { title: "Ask for help", text: "If stress feels overwhelming for weeks, reach out to a mental health professional." },
    ],
  },
  {
    id: "posture",
    emoji: "🧍",
    title: "Maintain Good Posture",
    description: "Proper posture prevents back pain and improves overall body alignment.",
    category: "Physical Health",
    readTime: "4 min",
    rating: 4.6,
    difficulty: "Easy",
    popular: false,
    bullets: ["Keep shoulders back and relaxed", "Align ears over shoulders", "Set your screen at eye level", "Stretch every hour"],
    guide: [
      { title: "Stack your spine", text: "Keep ears over shoulders and shoulders over hips when sitting or standing." },
      { title: "Set up your desk", text: "Screen at eye level, feet flat on the floor, elbows at 90 degrees." },
      { title: "Relax your shoulders", text: "Roll them back and down a few times an hour to release tension." },
      { title: "Strengthen your core", text: "Planks and bridges support your lower back and posture." },
      { title: "Stretch regularly", text: "Neck, chest and hip-flexor stretches undo the effects of long sitting." },
    ],
  },
  {
    id: "eyes",
    emoji: "👀",
    title: "Protect Your Eyes from Digital Strain",
    description: "Simple habits to reduce eye strain from prolonged screen use.",
    category: "Eye Health",
    readTime: "3 min",
    rating: 4.7,
    difficulty: "Easy",
    popular: false,
    bullets: ["Follow the 20-20-20 rule", "Adjust screen brightness", "Blink often", "Get regular eye check-ups"],
    guide: [
      { title: "Use the 20-20-20 rule", text: "Every 20 minutes, look at something 20 feet away for 20 seconds." },
      { title: "Match screen brightness", text: "Your screen should be about as bright as your surroundings." },
      { title: "Blink more", text: "We blink less at screens; consciously blinking keeps eyes moist." },
      { title: "Keep distance", text: "Sit about an arm's length from your monitor." },
      { title: "Book eye exams", text: "Get your eyes checked every 1-2 years, or sooner if vision changes." },
    ],
  },
  {
    id: "immunity",
    emoji: "🛡️",
    title: "Boost Your Immune System Naturally",
    description: "Natural ways to strengthen your body's defense system.",
    category: "Immunity",
    readTime: "5 min",
    rating: 4.8,
    difficulty: "Easy",
    popular: true,
    bullets: ["Eat vitamin C rich foods", "Get adequate sleep", "Wash hands often", "Stay active"],
    guide: [
      { title: "Eat colourful foods", text: "Citrus, berries, peppers and leafy greens are rich in vitamin C and antioxidants." },
      { title: "Sleep well", text: "Your immune system repairs itself during 7-9 hours of quality sleep." },
      { title: "Wash your hands", text: "20 seconds with soap is one of the best ways to prevent infections." },
      { title: "Stay active", text: "Moderate exercise improves circulation of immune cells." },
      { title: "Keep vaccinations up to date", text: "Check with your doctor about recommended vaccines for your age." },
    ],
  },
];

export const tipCategories = Array.from(new Set(tips.map((t) => t.category)));
