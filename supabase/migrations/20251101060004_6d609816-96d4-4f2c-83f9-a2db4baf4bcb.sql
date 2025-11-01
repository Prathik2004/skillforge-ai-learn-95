-- Make instructor_id nullable for sample courses
ALTER TABLE public.courses ALTER COLUMN instructor_id DROP NOT NULL;

-- Add some sample courses for testing (without requiring actual instructor)
INSERT INTO public.courses (id, title, description, thumbnail_url, duration, price, category, level, rating, total_students)
VALUES 
(
  '11111111-1111-1111-1111-111111111111',
  'Complete Web Development Bootcamp 2024',
  'Master web development from scratch with HTML, CSS, JavaScript, React, Node.js, and more. Build real-world projects and become a full-stack developer.',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=300&fit=crop',
  '52h',
  89.99,
  'Web Development',
  'Beginner',
  4.9,
  12450
),
(
  '22222222-2222-2222-2222-222222222222',
  'Python for Data Science and Machine Learning',
  'Learn Python programming and master data science concepts. Work with Pandas, NumPy, Matplotlib, Scikit-learn and build ML models.',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=300&fit=crop',
  '42h',
  79.99,
  'Data Science',
  'Intermediate',
  4.8,
  8920
),
(
  '33333333-3333-3333-3333-333333333333',
  'UI/UX Design Fundamentals with Figma',
  'Master UI/UX design principles and learn Figma from scratch. Create stunning user interfaces and improve user experience.',
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop',
  '28h',
  69.99,
  'Design',
  'Beginner',
  4.9,
  6540
),
(
  '44444444-4444-4444-4444-444444444444',
  'React & TypeScript - The Complete Guide',
  'Build modern React applications with TypeScript. Learn hooks, context, Redux, and best practices for scalable apps.',
  'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=300&fit=crop',
  '38h',
  84.99,
  'Web Development',
  'Advanced',
  4.9,
  10200
),
(
  '55555555-5555-5555-5555-555555555555',
  'Digital Marketing Masterclass 2024',
  'Learn digital marketing strategies including SEO, social media marketing, email marketing, and analytics.',
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
  '32h',
  74.99,
  'Marketing',
  'Beginner',
  4.7,
  7890
),
(
  '66666666-6666-6666-6666-666666666666',
  'iOS & Swift Development Bootcamp',
  'Build iOS apps with Swift and SwiftUI. Learn Xcode, app architecture, and publish to the App Store.',
  'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=300&fit=crop',
  '58h',
  94.99,
  'Mobile Development',
  'Intermediate',
  4.8,
  9340
)
ON CONFLICT (id) DO NOTHING;