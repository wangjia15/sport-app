-- Comprehensive Exercise Library Seed Data
-- This file contains a wide variety of exercises across all categories

-- ======================
-- STRENGTH EXERCISES
-- ======================

-- CHEST EXERCISES
INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Push-Up', 'Classic bodyweight chest exercise', 'strength', '["chest", "shoulders", "triceps", "core"]', '["none"]', 'beginner', 'Start in plank position. Lower chest to floor, then push back up. Keep body straight throughout movement.', false, null),
('Incline Push-Up', 'Push-up variation with hands elevated', 'strength', '["chest", "shoulders", "triceps"]', '["bench", "box"]', 'beginner', 'Place hands on elevated surface. Perform push-up motion with body at an angle.', false, null),
('Decline Push-Up', 'Push-up variation with feet elevated', 'strength', '["chest", "shoulders", "triceps"]', '["bench", "box"]', 'intermediate', 'Place feet on elevated surface. Perform push-up with head lower than feet.', false, null),
('Diamond Push-Up', 'Push-up with hands forming diamond shape', 'strength', '["triceps", "chest", "shoulders"]', '["none"]', 'intermediate', 'Form diamond with hands under chest. Perform push-up focusing on triceps engagement.', false, null),
('Wide-Grip Push-Up', 'Push-up with hands wider than shoulders', 'strength', '["chest", "shoulders"]', '["none"]', 'beginner', 'Place hands wider than shoulder width. Perform push-up emphasizing chest muscles.', false, null),
('Bench Press', 'Barbell chest press on bench', 'strength', '["chest", "shoulders", "triceps"]', '["barbell", "bench"]', 'intermediate', 'Lie on bench, lower bar to chest, press up to arms extended. Keep feet on floor and back arched slightly.', false, null),
('Dumbbell Bench Press', 'Dumbbell chest press variation', 'strength', '["chest", "shoulders", "triceps"]', '["dumbbells", "bench"]', 'intermediate', 'Lie on bench with dumbbells. Lower weights to chest level, press up to arms extended.', false, null),
('Incline Bench Press', 'Chest press on inclined bench', 'strength', '["upper chest", "shoulders", "triceps"]', '["barbell", "incline bench"]', 'intermediate', 'Perform bench press on 30-45 degree inclined bench. Targets upper chest muscles.', false, null),
('Chest Dips', 'Bodyweight exercise targeting lower chest', 'strength', '["lower chest", "triceps", "shoulders"]', '["dip bars", "parallel bars"]', 'intermediate', 'Support body on parallel bars. Lower body by bending arms, then push back up.', false, null),
('Chest Fly', 'Isolation exercise for chest', 'strength', '["chest"]', '["dumbbells", "bench"]', 'beginner', 'Lie on bench with dumbbells. Open arms wide, then bring together above chest in arc motion.', false, null);

-- BACK EXERCISES
INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Pull-Up', 'Classic upper body pulling exercise', 'strength', '["back", "biceps", "shoulders"]', '["pull-up bar"]', 'intermediate', 'Hang from bar with overhand grip. Pull body up until chin clears bar, lower slowly.', false, null),
('Chin-Up', 'Pull-up variation with underhand grip', 'strength', '["back", "biceps"]', '["pull-up bar"]', 'intermediate', 'Hang from bar with underhand grip. Pull up until chin clears bar. Emphasizes biceps more.', false, null),
('Assisted Pull-Up', 'Pull-up with assistance for beginners', 'strength', '["back", "biceps"]', '["assisted pull-up machine", "resistance band"]', 'beginner', 'Use assistance to reduce body weight while learning pull-up movement pattern.', false, null),
('Lat Pulldown', 'Cable machine exercise for back', 'strength', '["back", "biceps"]', '["lat pulldown machine"]', 'beginner', 'Sit at machine, pull bar down to chest. Focus on squeezing shoulder blades together.', false, null),
('Bent-Over Row', 'Rowing exercise with barbell', 'strength', '["back", "biceps", "rear delts"]', '["barbell"]', 'intermediate', 'Bend forward at hips, row barbell to lower chest. Keep back straight and core tight.', false, null),
('Dumbbell Row', 'Single-arm rowing exercise', 'strength', '["back", "biceps"]', '["dumbbells", "bench"]', 'beginner', 'Support one knee on bench, row dumbbell to hip. Squeeze shoulder blade at top.', false, null),
('Seated Cable Row', 'Horizontal pulling exercise', 'strength', '["back", "biceps", "rear delts"]', '["cable machine"]', 'beginner', 'Sit upright, pull cable to lower chest. Squeeze shoulder blades together at end.', false, null),
('T-Bar Row', 'Rowing exercise with T-bar', 'strength', '["back", "biceps"]', '["T-bar", "plates"]', 'intermediate', 'Straddle T-bar, bend forward and row weight to chest. Keep back straight.', false, null),
('Face Pull', 'Cable exercise for rear delts and upper back', 'strength', '["rear delts", "upper back"]', '["cable machine", "rope attachment"]', 'beginner', 'Pull rope to face level, separating hands at end. Focus on squeezing shoulder blades.', false, null),
('Superman', 'Bodyweight back extension', 'strength', '["lower back", "glutes"]', '["none"]', 'beginner', 'Lie face down, lift chest and legs off ground simultaneously. Hold briefly then lower.', false, null);

-- SHOULDER EXERCISES
INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Shoulder Press', 'Overhead pressing movement', 'strength', '["shoulders", "triceps"]', '["dumbbells"]', 'beginner', 'Press dumbbells overhead from shoulder height. Keep core tight and avoid arching back.', false, null),
('Military Press', 'Standing barbell shoulder press', 'strength', '["shoulders", "triceps", "core"]', '["barbell"]', 'intermediate', 'Stand with feet hip-width, press barbell overhead. Keep core engaged throughout.', false, null),
('Lateral Raise', 'Side shoulder isolation exercise', 'strength', '["side delts"]', '["dumbbells"]', 'beginner', 'Raise dumbbells to sides until parallel to floor. Control the lowering phase.', false, null),
('Front Raise', 'Front shoulder isolation exercise', 'strength', '["front delts"]', '["dumbbells"]', 'beginner', 'Raise dumbbells forward to shoulder height. Keep slight bend in elbows.', false, null),
('Rear Delt Fly', 'Rear shoulder isolation exercise', 'strength', '["rear delts"]', '["dumbbells"]', 'beginner', 'Bend forward, raise dumbbells to sides. Squeeze shoulder blades together.', false, null),
('Pike Push-Up', 'Bodyweight shoulder exercise', 'strength', '["shoulders", "triceps"]', '["none"]', 'intermediate', 'Start in downward dog position, lower head toward ground, push back up.', false, null),
('Handstand Push-Up', 'Advanced bodyweight shoulder exercise', 'strength', '["shoulders", "triceps", "core"]', '["wall"]', 'advanced', 'Perform push-up in handstand position against wall. Requires significant strength.', false, null),
('Arnold Press', 'Rotating shoulder press variation', 'strength', '["shoulders"]', '["dumbbells"]', 'intermediate', 'Start with palms facing you, rotate and press overhead, reverse on way down.', false, null),
('Upright Row', 'Vertical pulling exercise for shoulders', 'strength', '["shoulders", "traps"]', '["barbell", "dumbbells"]', 'beginner', 'Pull weight vertically to chest level, leading with elbows. Keep weight close to body.', false, null),
('Shrugs', 'Trap-focused exercise', 'strength', '["traps"]', '["dumbbells", "barbell"]', 'beginner', 'Lift shoulders toward ears, hold briefly, lower slowly. Keep arms straight.', false, null);

-- ARM EXERCISES
INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Bicep Curls', 'Classic bicep isolation exercise', 'strength', '["biceps"]', '["dumbbells"]', 'beginner', 'Curl dumbbells from arms extended to full contraction. Keep elbows at sides.', false, null),
('Hammer Curls', 'Neutral grip bicep exercise', 'strength', '["biceps", "forearms"]', '["dumbbells"]', 'beginner', 'Curl with palms facing each other. Targets different part of bicep and forearms.', false, null),
('Tricep Dips', 'Bodyweight tricep exercise', 'strength', '["triceps", "shoulders"]', '["chair", "bench"]', 'beginner', 'Support body weight on hands, lower by bending elbows, push back up.', false, null),
('Tricep Extensions', 'Overhead tricep exercise', 'strength', '["triceps"]', '["dumbbell"]', 'beginner', 'Hold weight overhead, lower behind head by bending elbows, extend back up.', false, null),
('Close-Grip Push-Up', 'Push-up variation targeting triceps', 'strength', '["triceps", "chest"]', '["none"]', 'intermediate', 'Perform push-up with hands close together, emphasizing tricep engagement.', false, null),
('Concentration Curls', 'Isolated bicep exercise', 'strength', '["biceps"]', '["dumbbell"]', 'beginner', 'Sit with elbow braced on thigh, curl weight with strict form. One arm at a time.', false, null),
('21s Bicep Curls', 'High-intensity bicep exercise', 'strength', '["biceps"]', '["barbell", "dumbbells"]', 'intermediate', '7 bottom-half reps, 7 top-half reps, 7 full reps. Continuous without rest.', false, null),
('Tricep Kickbacks', 'Tricep isolation exercise', 'strength', '["triceps"]', '["dumbbells"]', 'beginner', 'Bend forward, keep upper arm parallel to floor, extend forearm back.', false, null),
('Barbell Curls', 'Classic barbell bicep exercise', 'strength', '["biceps"]', '["barbell"]', 'beginner', 'Curl barbell from arms extended to chest. Keep elbows stable at sides.', false, null),
('Overhead Tricep Press', 'Seated tricep exercise', 'strength', '["triceps"]', '["dumbbell"]', 'beginner', 'Sit upright, hold weight overhead with both hands, lower behind head.', false, null);

-- LEG EXERCISES
INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Squats', 'Fundamental lower body exercise', 'strength', '["quadriceps", "glutes", "hamstrings"]', '["none"]', 'beginner', 'Lower hips as if sitting back into chair, keep chest up, push through heels to stand.', false, null),
('Goblet Squats', 'Squat holding weight at chest', 'strength', '["quadriceps", "glutes", "core"]', '["dumbbell", "kettlebell"]', 'beginner', 'Hold weight at chest, perform squat movement. Good for learning squat form.', false, null),
('Jump Squats', 'Explosive squat variation', 'strength', '["quadriceps", "glutes", "calves"]', '["none"]', 'intermediate', 'Perform squat, then jump up explosively. Land softly and immediately repeat.', false, null),
('Lunges', 'Single-leg strengthening exercise', 'strength', '["quadriceps", "glutes", "hamstrings"]', '["none"]', 'beginner', 'Step forward into lunge position, lower back knee toward ground, push back to start.', false, null),
('Reverse Lunges', 'Lunge stepping backward', 'strength', '["quadriceps", "glutes"]', '["none"]', 'beginner', 'Step backward into lunge position. Often easier on knees than forward lunges.', false, null),
('Side Lunges', 'Lateral lunge movement', 'strength', '["quadriceps", "glutes", "adductors"]', '["none"]', 'beginner', 'Step to side, sit back into hip, keep other leg straight. Return to center.', false, null),
('Bulgarian Split Squats', 'Single-leg squat with rear foot elevated', 'strength', '["quadriceps", "glutes"]', '["bench", "box"]', 'intermediate', 'Place rear foot on elevated surface, perform single-leg squat motion.', false, null),
('Wall Sits', 'Isometric quadricep exercise', 'strength', '["quadriceps", "glutes"]', '["wall"]', 'beginner', 'Sit against wall with thighs parallel to floor. Hold position for time.', false, null),
('Calf Raises', 'Calf strengthening exercise', 'strength', '["calves"]', '["none"]', 'beginner', 'Rise up on toes, hold briefly, lower slowly. Can be done on stairs for greater range.', false, null),
('Single-Leg Calf Raises', 'Unilateral calf exercise', 'strength', '["calves"]', '["none"]', 'intermediate', 'Perform calf raises one leg at a time for increased difficulty and balance challenge.', false, null),
('Deadlifts', 'Hip hinge movement pattern', 'strength', '["hamstrings", "glutes", "back"]', '["barbell", "dumbbells"]', 'intermediate', 'Hinge at hips, lower weight toward floor, drive hips forward to stand. Keep back straight.', false, null),
('Romanian Deadlifts', 'Hamstring-focused deadlift variation', 'strength', '["hamstrings", "glutes"]', '["barbell", "dumbbells"]', 'intermediate', 'Keep legs straighter than conventional deadlift, focus on hip hinge movement.', false, null),
('Glute Bridges', 'Hip extension exercise', 'strength', '["glutes", "hamstrings"]', '["none"]', 'beginner', 'Lie on back, drive hips up by squeezing glutes. Hold briefly at top.', false, null),
('Single-Leg Glute Bridges', 'Unilateral glute exercise', 'strength', '["glutes", "hamstrings", "core"]', '["none"]', 'intermediate', 'Perform glute bridge with one leg extended. Increases difficulty and core engagement.', false, null),
('Step-Ups', 'Unilateral leg strengthening', 'strength', '["quadriceps", "glutes"]', '["box", "bench"]', 'beginner', 'Step up onto elevated surface, drive through heel, step down with control.', false, null);

-- CORE EXERCISES
INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Plank', 'Isometric core strengthening exercise', 'strength', '["core", "shoulders"]', '["none"]', 'beginner', 'Hold body straight from head to heels. Keep core tight and breathe normally.', false, null),
('Side Plank', 'Lateral core strengthening', 'strength', '["obliques", "core"]', '["none"]', 'intermediate', 'Lie on side, support body on forearm and feet. Keep body straight.', false, null),
('Crunches', 'Basic abdominal exercise', 'strength', '["abs"]', '["none"]', 'beginner', 'Lie on back, lift shoulders off ground by contracting abs. Keep lower back on floor.', false, null),
('Bicycle Crunches', 'Dynamic core exercise', 'strength', '["abs", "obliques"]', '["none"]', 'beginner', 'Alternate bringing opposite elbow to knee in cycling motion.', false, null),
('Russian Twists', 'Rotational core exercise', 'strength', '["obliques", "abs"]', '["none", "medicine ball"]', 'beginner', 'Sit with knees bent, lean back slightly, rotate torso side to side.', false, null),
('Dead Bug', 'Core stability exercise', 'strength', '["core", "abs"]', '["none"]', 'beginner', 'Lie on back, extend opposite arm and leg, hold, then switch sides.', false, null),
('Bird Dog', 'Core and back stability exercise', 'strength', '["core", "back", "glutes"]', '["none"]', 'beginner', 'On hands and knees, extend opposite arm and leg, hold, then switch.', false, null),
('Mountain Climbers', 'Dynamic core and cardio exercise', 'strength', '["core", "shoulders", "legs"]', '["none"]', 'intermediate', 'In plank position, alternate bringing knees to chest in running motion.', false, null),
('Leg Raises', 'Lower abdominal exercise', 'strength', '["lower abs", "hip flexors"]', '["none"]', 'intermediate', 'Lie on back, raise straight legs to 90 degrees, lower slowly without touching floor.', false, null),
('Hanging Knee Raises', 'Advanced lower ab exercise', 'strength', '["abs", "hip flexors"]', '["pull-up bar"]', 'advanced', 'Hang from bar, raise knees to chest, lower slowly with control.', false, null),
('Hollow Body Hold', 'Gymnastic core exercise', 'strength', '["core", "abs"]', '["none"]', 'intermediate', 'Lie on back, press lower back to floor, hold hollow position with arms and legs raised.', false, null),
('V-Ups', 'Dynamic abdominal exercise', 'strength', '["abs", "hip flexors"]', '["none"]', 'intermediate', 'Lie on back, simultaneously raise legs and torso to form V shape.', false, null);

-- ======================
-- CARDIO EXERCISES
-- ======================

INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Running', 'Classic cardiovascular exercise', 'cardio', '["legs", "glutes", "core"]', '["none"]', 'beginner', 'Maintain steady pace, land midfoot, keep posture upright. Start with comfortable pace.', false, null),
('Jogging', 'Light-intensity running', 'cardio', '["legs", "glutes"]', '["none"]', 'beginner', 'Run at conversational pace. Good for building aerobic base and recovery.', false, null),
('Sprints', 'High-intensity short-distance running', 'cardio', '["legs", "glutes", "core"]', '["none"]', 'intermediate', 'Run at maximum effort for short distances. Include adequate rest between sprints.', false, null),
('Walking', 'Low-impact cardiovascular exercise', 'cardio', '["legs"]', '["none"]', 'beginner', 'Maintain brisk pace, swing arms naturally. Great for beginners or recovery days.', false, null),
('Jumping Jacks', 'Full-body cardio exercise', 'cardio', '["legs", "shoulders", "core"]', '["none"]', 'beginner', 'Jump while spreading legs and raising arms overhead, return to start position.', false, null),
('High Knees', 'Cardio exercise with leg focus', 'cardio', '["legs", "core"]', '["none"]', 'beginner', 'Run in place bringing knees up toward chest. Maintain fast cadence.', false, null),
('Butt Kicks', 'Dynamic cardio movement', 'cardio', '["hamstrings", "calves"]', '["none"]', 'beginner', 'Run in place kicking heels up toward glutes. Keep thighs vertical.', false, null),
('Burpees', 'Full-body high-intensity exercise', 'cardio', '["full body"]', '["none"]', 'intermediate', 'Squat down, jump back to plank, push-up, jump feet to hands, jump up with arms overhead.', false, null),
('Box Jumps', 'Explosive jumping exercise', 'cardio', '["legs", "glutes"]', '["box", "platform"]', 'intermediate', 'Jump onto elevated surface, land softly, step or jump down. Focus on soft landings.', false, null),
('Jump Rope', 'Classic cardio exercise', 'cardio', '["calves", "shoulders", "core"]', '["jump rope"]', 'beginner', 'Jump continuously over rope. Start with basic bounce, progress to variations.', false, null),
('Cycling', 'Low-impact cardio exercise', 'cardio', '["legs", "glutes"]', '["bicycle", "stationary bike"]', 'beginner', 'Maintain steady cadence and resistance. Good for joint-friendly cardio.', false, null),
('Rowing', 'Full-body cardio exercise', 'cardio', '["back", "legs", "arms", "core"]', '["rowing machine"]', 'beginner', 'Drive with legs, pull with back and arms. Focus on technique over speed.', false, null),
('Swimming', 'Full-body low-impact cardio', 'cardio', '["full body"]', '["pool"]', 'beginner', 'Various strokes available. Excellent full-body, joint-friendly exercise.', false, null),
('Stair Climbing', 'Lower body cardio exercise', 'cardio', '["legs", "glutes"]', '["stairs", "step platform"]', 'beginner', 'Climb stairs at steady pace. Can use actual stairs or step platform.', false, null),
('Battle Ropes', 'High-intensity upper body cardio', 'cardio', '["arms", "shoulders", "core"]', '["battle ropes"]', 'intermediate', 'Create waves with heavy ropes. Various patterns available (alternating, spirals, slams).', false, null),
('Kettlebell Swings', 'Ballistic hip-hinge exercise', 'cardio', '["glutes", "hamstrings", "core"]', '["kettlebell"]', 'intermediate', 'Swing kettlebell from between legs to chest height using hip drive. Keep back straight.', false, null),
('Dancing', 'Fun cardiovascular activity', 'cardio', '["full body"]', '["none"]', 'beginner', 'Move to music, various styles available. Great for enjoyable cardio workout.', false, null);

-- ======================
-- FLEXIBILITY EXERCISES
-- ======================

INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Forward Fold', 'Hamstring and back stretch', 'flexibility', '["hamstrings", "back"]', '["none"]', 'beginner', 'Stand with feet hip-width, hinge at hips and reach toward floor. Keep legs straight.', false, null),
('Downward Dog', 'Full-body stretch and strength pose', 'flexibility', '["shoulders", "hamstrings", "calves"]', '["none"]', 'beginner', 'From hands and knees, lift hips up and back. Create inverted V shape.', false, null),
('Child''s Pose', 'Restorative stretch for back', 'flexibility', '["back", "hips"]', '["none"]', 'beginner', 'Kneel and sit back on heels, reach arms forward on floor. Rest and breathe.', false, null),
('Cat-Cow Stretch', 'Spinal mobility exercise', 'flexibility', '["spine", "core"]', '["none"]', 'beginner', 'On hands and knees, alternate arching and rounding spine. Move slowly and breathe.', false, null),
('Pigeon Pose', 'Hip opener stretch', 'flexibility', '["hips", "glutes"]', '["none"]', 'intermediate', 'Bring one leg forward bent, extend other leg back. Sit into stretch.', false, null),
('Seated Forward Fold', 'Seated hamstring stretch', 'flexibility', '["hamstrings", "back"]', '["none"]', 'beginner', 'Sit with legs extended, reach forward toward feet. Keep spine long.', false, null),
('Butterfly Stretch', 'Inner thigh stretch', 'flexibility', '["adductors", "hips"]', '["none"]', 'beginner', 'Sit with soles of feet together, gently press knees toward floor.', false, null),
('Figure-4 Stretch', 'Hip and glute stretch', 'flexibility', '["hips", "glutes"]', '["none"]', 'beginner', 'Lie on back, place ankle on opposite knee, pull thigh toward chest.', false, null),
('Cobra Pose', 'Back extension stretch', 'flexibility', '["spine", "chest", "hip flexors"]', '["none"]', 'beginner', 'Lie face down, push up on hands to arch back. Keep hips on ground.', false, null),
('Triangle Pose', 'Side body stretch', 'flexibility', '["side body", "hamstrings"]', '["none"]', 'beginner', 'Stand wide, reach one hand to floor while other reaches up. Create triangle shape.', false, null),
('Warrior I', 'Hip flexor and shoulder stretch', 'flexibility', '["hip flexors", "shoulders"]', '["none"]', 'beginner', 'Lunge position with back leg straight, arms reaching overhead.', false, null),
('Seated Spinal Twist', 'Spine rotation stretch', 'flexibility', '["spine", "obliques"]', '["none"]', 'beginner', 'Sit cross-legged, place hand behind you, rotate spine. Look over shoulder.', false, null),
('Hip Circles', 'Hip mobility exercise', 'flexibility', '["hips"]', '["none"]', 'beginner', 'Stand on one leg, make circles with other leg. Both directions.', false, null),
('Arm Circles', 'Shoulder mobility exercise', 'flexibility', '["shoulders"]', '["none"]', 'beginner', 'Extend arms to sides, make small to large circles. Both directions.', false, null),
('Neck Rolls', 'Neck mobility exercise', 'flexibility', '["neck"]', '["none"]', 'beginner', 'Slowly roll head in circles. Be gentle and avoid forcing movement.', false, null),
('Calf Stretch', 'Lower leg stretch', 'flexibility', '["calves", "achilles"]', '["wall"]', 'beginner', 'Place hands on wall, step back with one leg straight. Feel stretch in calf.', false, null),
('Quad Stretch', 'Front thigh stretch', 'flexibility', '["quadriceps"]', '["none"]', 'beginner', 'Stand on one leg, pull other foot toward glutes. Keep knees together.', false, null),
('Shoulder Rolls', 'Shoulder mobility exercise', 'flexibility', '["shoulders"]', '["none"]', 'beginner', 'Roll shoulders backward and forward in circular motion. Helps release tension.', false, null);

-- ======================
-- SPORTS EXERCISES
-- ======================

INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Basketball Shooting', 'Basketball skill practice', 'sports', '["arms", "legs", "core"]', '["basketball", "hoop"]', 'beginner', 'Practice shooting technique from various positions. Focus on form and follow-through.', false, null),
('Soccer Ball Juggling', 'Soccer ball control practice', 'sports', '["legs", "core", "balance"]', '["soccer ball"]', 'intermediate', 'Keep ball in air using feet, thighs, head. Develops touch and coordination.', false, null),
('Tennis Strokes', 'Tennis technique practice', 'sports', '["arms", "shoulders", "core", "legs"]', '["tennis racket", "tennis balls"]', 'beginner', 'Practice forehand, backhand, and serve. Focus on proper form and footwork.', false, null),
('Baseball Swings', 'Baseball batting practice', 'sports', '["core", "arms", "shoulders"]', '["baseball bat"]', 'beginner', 'Practice swing mechanics. Focus on rotation and follow-through.', false, null),
('Football Throws', 'Football throwing practice', 'sports', '["arms", "shoulders", "core"]', '["football"]', 'beginner', 'Practice throwing accuracy and distance. Work on spiral and follow-through.', false, null),
('Volleyball Serves', 'Volleyball serving practice', 'sports', '["shoulders", "arms", "core"]', '["volleyball"]', 'beginner', 'Practice overhand and underhand serves. Focus on accuracy and power.', false, null),
('Boxing Punches', 'Boxing technique practice', 'sports', '["arms", "shoulders", "core"]', '["boxing gloves", "heavy bag"]', 'intermediate', 'Practice jab, cross, hook, uppercut. Focus on form and combinations.', false, null),
('Golf Swings', 'Golf swing practice', 'sports', '["core", "shoulders", "arms"]', '["golf club"]', 'beginner', 'Practice golf swing mechanics. Focus on tempo and follow-through.', false, null),
('Rock Climbing Moves', 'Climbing technique practice', 'sports', '["arms", "back", "core", "legs"]', '["climbing wall", "holds"]', 'intermediate', 'Practice various climbing moves and techniques. Build strength and problem-solving skills.', false, null),
('Swimming Strokes', 'Swimming technique practice', 'sports', '["full body"]', '["pool"]', 'beginner', 'Practice freestyle, backstroke, breaststroke, butterfly. Focus on technique over speed.', false, null),
('Martial Arts Kicks', 'Martial arts kicking practice', 'sports', '["legs", "core", "balance"]', '["none"]', 'intermediate', 'Practice various kicks (front, side, roundhouse). Focus on balance and control.', false, null),
('Skateboarding Tricks', 'Skateboarding skill practice', 'sports', '["legs", "core", "balance"]', '["skateboard"]', 'intermediate', 'Practice basic to advanced skateboarding tricks. Start with basics like ollies.', false, null),
('Surfing Pop-ups', 'Surfing technique practice', 'sports', '["full body", "core"]', '["surfboard"]', 'intermediate', 'Practice going from lying to standing on surfboard. Build muscle memory for waves.', false, null);

-- ======================
-- FUNCTIONAL EXERCISES
-- ======================

INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Turkish Get-Up', 'Complex full-body movement', 'functional', '["full body"]', '["kettlebell", "dumbbell"]', 'advanced', 'Complex movement from lying to standing while holding weight overhead. Break into steps initially.', false, null),
('Farmer''s Walk', 'Loaded carry exercise', 'functional', '["grip", "core", "traps"]', '["dumbbells", "kettlebells"]', 'beginner', 'Walk while carrying heavy weights at sides. Maintain upright posture and controlled breathing.', false, null),
('Bear Crawl', 'Quadrupedal movement pattern', 'functional', '["shoulders", "core", "legs"]', '["none"]', 'intermediate', 'Crawl on hands and feet keeping knees slightly off ground. Move forward, backward, and sideways.', false, null),
('Crab Walk', 'Reverse quadrupedal movement', 'functional', '["shoulders", "glutes", "core"]', '["none"]', 'intermediate', 'Walk backward on hands and feet with belly facing up. Keep hips high.', false, null),
('Sled Push', 'Pushing movement pattern', 'functional', '["legs", "shoulders", "core"]', '["sled", "weight plates"]', 'intermediate', 'Push weighted sled by driving through legs. Maintain low body position.', false, null),
('Sled Pull', 'Pulling movement pattern', 'functional', '["back", "legs", "core"]', '["sled", "rope"]', 'intermediate', 'Pull weighted sled using rope or handles. Use proper pulling mechanics.', false, null),
('Medicine Ball Slams', 'Explosive full-body exercise', 'functional', '["core", "shoulders", "legs"]', '["medicine ball"]', 'intermediate', 'Lift ball overhead and slam down forcefully. Engage core and use full body.', false, null),
('Box Step-Ups', 'Unilateral stepping movement', 'functional', '["legs", "glutes", "balance"]', '["box", "platform"]', 'beginner', 'Step up onto box leading with one leg. Focus on control and balance.', false, null),
('Sandbag Carries', 'Unstable load carrying', 'functional', '["full body", "core"]', '["sandbag"]', 'intermediate', 'Carry sandbag in various positions. The instability challenges stabilizing muscles.', false, null),
('Crawling Patterns', 'Natural movement patterns', 'functional', '["full body"]', '["none"]', 'beginner', 'Various crawling movements (army crawl, lizard crawl). Builds coordination and strength.', false, null),
('Single-Leg Deadlift', 'Unilateral hip hinge pattern', 'functional', '["hamstrings", "glutes", "balance"]', '["dumbbells"]', 'intermediate', 'Perform deadlift on one leg. Challenges balance and unilateral strength.', false, null),
('Overhead Carry', 'Stabilization carry exercise', 'functional', '["shoulders", "core"]', '["kettlebell", "dumbbell"]', 'intermediate', 'Walk while holding weight overhead. Challenges shoulder stability and core strength.', false, null);

-- ======================
-- BALANCE & STABILITY
-- ======================

INSERT OR IGNORE INTO exercise_types (name, description, category, muscle_groups, equipment_needed, difficulty_level, instructions, is_custom, created_by) VALUES
('Single-Leg Stand', 'Basic balance exercise', 'balance', '["legs", "core"]', '["none"]', 'beginner', 'Stand on one leg for time. Close eyes or move arms to increase difficulty.', false, null),
('Tree Pose', 'Yoga balance pose', 'balance', '["legs", "core"]', '["none"]', 'beginner', 'Stand on one leg, place other foot on inner thigh. Focus on a fixed point.', false, null),
('Warrior III', 'Dynamic balance pose', 'balance', '["legs", "core", "back"]', '["none"]', 'intermediate', 'Stand on one leg, extend other leg and arms parallel to floor. Hold position.', false, null),
('Balance Board', 'Balance training tool exercise', 'balance', '["legs", "core"]', '["balance board"]', 'beginner', 'Stand on balance board and maintain stability. Progress to movements.', false, null),
('BOSU Ball Squats', 'Unstable surface squats', 'balance', '["legs", "core"]', '["BOSU ball"]', 'intermediate', 'Perform squats while standing on BOSU ball. Challenges balance and proprioception.', false, null),
('Slack Line Walking', 'Dynamic balance challenge', 'balance', '["legs", "core"]', '["slack line"]', 'intermediate', 'Walk across suspended slack line. Develops dynamic balance and focus.', false, null),
('Stability Ball Holds', 'Core stability on ball', 'balance', '["core", "legs"]', '["stability ball"]', 'beginner', 'Sit or lie on stability ball maintaining balance. Various positions available.', false, null),
('Single-Leg Deadlift to Stand', 'Dynamic balance movement', 'balance', '["legs", "glutes", "core"]', '["none"]', 'intermediate', 'Perform single-leg deadlift and return to standing balance. Challenges stability.', false, null),
('Eyes Closed Balance', 'Sensory-challenged balance', 'balance', '["legs", "core"]', '["none"]', 'intermediate', 'Perform balance exercises with eyes closed. Removes visual input.', false, null),
('Dynamic Balance Reaches', 'Multi-directional balance', 'balance', '["legs", "core"]', '["none"]', 'intermediate', 'Stand on one leg, reach in different directions with arms or free leg.', false, null);

-- Update the created_at and updated_at timestamps to current time
UPDATE exercise_types SET
    created_at = CURRENT_TIMESTAMP,
    updated_at = CURRENT_TIMESTAMP
WHERE created_at IS NULL;