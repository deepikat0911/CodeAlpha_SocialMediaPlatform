-- ============================================================================
-- ConnectSphere Realistic Seed Data
-- All demo accounts share the password: Password123!
-- ============================================================================

INSERT INTO users (username, full_name, email, password_hash, avatar_url, cover_url, bio, location, website) VALUES
(
    'alexrivera',
    'Alex Rivera',
    'alex.rivera@connectsphere.io',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80',
    'Staff Product Designer & visual storyteller. Exploring human-centered interfaces, coffee shops, and coastal trails.',
    'San Francisco, CA',
    'https://alexrivera.design'
),
(
    'mayalin',
    'Maya Lin',
    'maya.lin@connectsphere.io',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=80',
    'Distributed Systems Engineer | Rust & PostgreSQL enthusiast. Writing about scalable architectures.',
    'Seattle, WA',
    'https://mayalin.dev'
),
(
    'marcusvance',
    'Marcus Vance',
    'marcus.vance@connectsphere.io',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80',
    'Architectural photographer & minimalist traveler. Capturing light and geometry across 30+ countries.',
    'New York, NY',
    'https://marcusvance.studio'
),
(
    'priyasharma',
    'Priya Sharma',
    'priya.sharma@connectsphere.io',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=80',
    'AI Product Lead & Angel Investor. Building tools that amplify human creativity.',
    'Bengaluru, India',
    'https://priyasharma.co'
),
(
    'liamoconnor',
    'Liam O''Connor',
    'liam.oconnor@connectsphere.io',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80',
    'Indie founder & weekend trail runner. Documenting the journey from 0 to 10k MRR.',
    'Austin, TX',
    'https://liambuilds.io'
),
(
    'elenarostova',
    'Elena Rostova',
    'elena.rostova@connectsphere.io',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=80',
    'Botanical chef & cookbook author. Seasonal recipes, ceramics, and slow mornings.',
    'Portland, OR',
    'https://elenakitchen.com'
);

-- Follow relationships
INSERT INTO followers (follower_id, following_id) VALUES
(1, 2), (1, 3), (1, 4), (1, 6),
(2, 1), (2, 4), (2, 5),
(3, 1), (3, 2), (3, 6),
(4, 1), (4, 2), (4, 3), (4, 5),
(5, 1), (5, 2), (5, 4),
(6, 1), (6, 3);

-- Posts
INSERT INTO posts (user_id, caption, image_url, created_at) VALUES
(
    1,
    'Morning light hitting the studio desk right before our design system critique. Nothing beats clean typography, generous whitespace, and a fresh pour-over.',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
    NOW() - INTERVAL '18 hours'
),
(
    3,
    'Golden hour symmetry in downtown Kyoto. Waited forty minutes for the crowd to clear so the reflections could breathe.',
    'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    NOW() - INTERVAL '14 hours'
),
(
    2,
    'Hot take: 90% of microservices architectures should have stayed a well-structured modular monolith backed by PostgreSQL with proper indexing and read replicas.',
    '',
    NOW() - INTERVAL '11 hours'
),
(
    6,
    'Freshly baked sourdough focaccia with rosemary, roasted garlic confit, and flaky sea salt straight out of the stone oven.',
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80',
    NOW() - INTERVAL '8 hours'
),
(
    4,
    'Wrapping up an energizing week meeting early-stage builders in Bengaluru. The pace of thoughtful product execution right now is inspiring.',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    NOW() - INTERVAL '5 hours'
),
(
    5,
    'Hit 10 miles along Lady Bird Lake at sunrise before shipping v2.4 of our analytics dashboard. Consistency compounds in fitness and software alike.',
    'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=1200&q=80',
    NOW() - INTERVAL '2 hours'
);

-- Likes
INSERT INTO likes (user_id, post_id) VALUES
(2, 1), (3, 1), (4, 1), (5, 1), (6, 1),
(1, 2), (2, 2), (4, 2), (6, 2),
(1, 3), (3, 3), (4, 3), (5, 3),
(1, 4), (2, 4), (3, 4), (5, 4),
(1, 5), (2, 5), (5, 5),
(1, 6), (2, 6), (4, 6);

-- Comments
INSERT INTO comments (user_id, post_id, content, created_at) VALUES
(2, 1, 'That workspace setup is immaculate! Which monitor arm are you using?', NOW() - INTERVAL '17 hours'),
(1, 1, 'Thank you Maya! It is the Ergotron LX in matte black—super sturdy.', NOW() - INTERVAL '16 hours'),
(1, 2, 'The color grading and architectural lines here are breathtaking, Marcus.', NOW() - INTERVAL '13 hours'),
(4, 3, 'Couldn''t agree more. Postgres handles way more scale than people give it credit for.', NOW() - INTERVAL '10 hours'),
(5, 3, 'Preach! Saved us six months of DevOps overhead by keeping our core on Postgres.', NOW() - INTERVAL '9 hours'),
(3, 4, 'I can practically smell the rosemary through my screen!', NOW() - INTERVAL '7 hours'),
(1, 5, 'Excited to see what comes out of those sessions, Priya!', NOW() - INTERVAL '4 hours');

-- Notifications
INSERT INTO notifications (recipient_id, actor_id, type, post_id, message, is_read, created_at) VALUES
(1, 2, 'like', 1, 'Maya Lin liked your post.', FALSE, NOW() - INTERVAL '17 hours'),
(1, 2, 'comment', 1, 'Maya Lin commented on your post: "That workspace setup is immaculate!"', FALSE, NOW() - INTERVAL '17 hours'),
(1, 3, 'follow', NULL, 'Marcus Vance started following you.', FALSE, NOW() - INTERVAL '12 hours'),
(1, 4, 'like', 1, 'Priya Sharma liked your post.', TRUE, NOW() - INTERVAL '10 hours'),
(2, 4, 'comment', 3, 'Priya Sharma commented on your post.', FALSE, NOW() - INTERVAL '10 hours');
