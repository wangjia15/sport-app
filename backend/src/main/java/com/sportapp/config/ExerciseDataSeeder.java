package com.sportapp.config;

import com.sportapp.entity.ExerciseType;
import com.sportapp.service.ExerciseService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

/**
 * Data seeder for populating the database with predefined exercise types
 */
@Component
public class ExerciseDataSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(ExerciseDataSeeder.class);

    @Autowired
    private ExerciseService exerciseService;

    @Override
    public void run(String... args) throws Exception {
        seedExerciseTypes();
    }

    private void seedExerciseTypes() {
        logger.info("Starting exercise type data seeding...");

        List<ExerciseType> existingTypes = exerciseService.getPredefinedExerciseTypes();
        if (!existingTypes.isEmpty()) {
            logger.info("Predefined exercise types already exist. Skipping seeding.");
            return;
        }

        List<ExerciseType> exerciseTypes = createPredefinedExercises();

        for (ExerciseType exerciseType : exerciseTypes) {
            try {
                exerciseService.save(exerciseType);
                logger.debug("Seeded exercise: {}", exerciseType.getName());
            } catch (Exception e) {
                logger.error("Failed to seed exercise: {}", exerciseType.getName(), e);
            }
        }

        logger.info("Exercise type data seeding completed. {} exercises added.", exerciseTypes.size());
    }

    private List<ExerciseType> createPredefinedExercises() {
        return Arrays.asList(
                // Strength - Chest Exercises
                new ExerciseType("Push-up", "Classic bodyweight chest exercise", "strength",
                        "[\"chest\", \"shoulders\", \"triceps\"]", "none", "beginner",
                        "Start in plank position. Lower chest to ground, then push back up."),

                new ExerciseType("Bench Press", "Barbell chest press on bench", "strength",
                        "[\"chest\", \"shoulders\", \"triceps\"]", "barbell, bench", "intermediate",
                        "Lie on bench, lower barbell to chest, press up explosively."),

                new ExerciseType("Incline Dumbbell Press", "Chest press on inclined bench with dumbbells", "strength",
                        "[\"upper chest\", \"shoulders\", \"triceps\"]", "dumbbells, incline bench", "intermediate",
                        "Set bench to 30-45 degrees. Press dumbbells up from chest level."),

                new ExerciseType("Chest Dips", "Bodyweight exercise for chest and triceps", "strength",
                        "[\"chest\", \"triceps\", \"shoulders\"]", "dip bars or parallel bars", "intermediate",
                        "Support body on bars, lower by bending arms, push back up."),

                // Strength - Back Exercises
                new ExerciseType("Pull-up", "Bodyweight back exercise", "strength",
                        "[\"lats\", \"biceps\", \"rhomboids\"]", "pull-up bar", "intermediate",
                        "Hang from bar, pull body up until chin over bar, lower with control."),

                new ExerciseType("Deadlift", "Compound exercise for posterior chain", "strength",
                        "[\"hamstrings\", \"glutes\", \"lats\", \"traps\"]", "barbell", "advanced",
                        "Stand with feet hip-width, lift barbell by extending hips and knees."),

                new ExerciseType("Bent-over Row", "Rowing motion for back muscles", "strength",
                        "[\"lats\", \"rhomboids\", \"rear delts\"]", "barbell or dumbbells", "intermediate",
                        "Hinge at hips, row weight to lower chest, squeeze shoulder blades."),

                new ExerciseType("Lat Pulldown", "Machine exercise for lats", "strength",
                        "[\"lats\", \"biceps\", \"rhomboids\"]", "lat pulldown machine", "beginner",
                        "Pull bar down to chest, focus on using back muscles."),

                // Strength - Leg Exercises
                new ExerciseType("Squat", "Fundamental leg exercise", "strength",
                        "[\"quadriceps\", \"glutes\", \"hamstrings\"]", "none or barbell", "beginner",
                        "Lower by bending knees and hips, keep chest up, drive through heels."),

                new ExerciseType("Lunges", "Single-leg strength exercise", "strength",
                        "[\"quadriceps\", \"glutes\", \"hamstrings\"]", "none or dumbbells", "beginner",
                        "Step forward, lower back knee, push back to starting position."),

                new ExerciseType("Bulgarian Split Squat", "Elevated rear foot split squat", "strength",
                        "[\"quadriceps\", \"glutes\", \"hamstrings\"]", "bench or step", "intermediate",
                        "Place rear foot on elevated surface, lower into squat position."),

                new ExerciseType("Calf Raises", "Exercise for calf muscles", "strength",
                        "[\"calves\"]", "none or dumbbells", "beginner",
                        "Rise up on toes, hold briefly, lower with control."),

                // Strength - Shoulder Exercises
                new ExerciseType("Overhead Press", "Vertical pressing movement", "strength",
                        "[\"shoulders\", \"triceps\", \"core\"]", "barbell or dumbbells", "intermediate",
                        "Press weight from shoulder height to overhead, keep core tight."),

                new ExerciseType("Lateral Raises", "Isolation exercise for side delts", "strength",
                        "[\"side delts\"]", "dumbbells", "beginner",
                        "Lift arms out to sides until parallel with ground, lower slowly."),

                new ExerciseType("Front Raises", "Isolation exercise for front delts", "strength",
                        "[\"front delts\"]", "dumbbells", "beginner",
                        "Lift arms forward until parallel with ground, keep slight bend in elbows."),

                // Strength - Arm Exercises
                new ExerciseType("Bicep Curls", "Basic bicep isolation", "strength",
                        "[\"biceps\"]", "dumbbells or barbell", "beginner",
                        "Curl weight up by flexing biceps, lower with control."),

                new ExerciseType("Tricep Dips", "Bodyweight tricep exercise", "strength",
                        "[\"triceps\", \"shoulders\"]", "bench or chair", "beginner",
                        "Lower body by bending arms, push back up focusing on triceps."),

                new ExerciseType("Hammer Curls", "Bicep variation with neutral grip", "strength",
                        "[\"biceps\", \"forearms\"]", "dumbbells", "beginner",
                        "Curl with thumbs up position, targets different part of biceps."),

                // Strength - Core Exercises
                new ExerciseType("Plank", "Isometric core exercise", "strength",
                        "[\"core\", \"shoulders\"]", "none", "beginner",
                        "Hold push-up position, keep body straight, breathe normally."),

                new ExerciseType("Crunches", "Basic abdominal exercise", "strength",
                        "[\"abs\"]", "none", "beginner",
                        "Lie on back, lift shoulders off ground using abs, lower slowly."),

                new ExerciseType("Russian Twists", "Rotational core exercise", "strength",
                        "[\"obliques\", \"abs\"]", "none or medicine ball", "intermediate",
                        "Sit with feet lifted, rotate torso side to side."),

                new ExerciseType("Mountain Climbers", "Dynamic core and cardio exercise", "strength",
                        "[\"core\", \"shoulders\", \"legs\"]", "none", "intermediate",
                        "In plank position, alternate bringing knees to chest rapidly."),

                // Cardio Exercises
                new ExerciseType("Running", "Outdoor or treadmill running", "cardio",
                        "[\"legs\", \"cardiovascular\"]", "none or treadmill", "beginner",
                        "Maintain steady pace, land on midfoot, keep posture upright."),

                new ExerciseType("Cycling", "Stationary or outdoor cycling", "cardio",
                        "[\"legs\", \"cardiovascular\"]", "bicycle or stationary bike", "beginner",
                        "Maintain steady cadence, adjust resistance for intensity."),

                new ExerciseType("Swimming", "Full-body cardiovascular exercise", "cardio",
                        "[\"full body\", \"cardiovascular\"]", "pool", "intermediate",
                        "Various strokes available, excellent low-impact cardio option."),

                new ExerciseType("Rowing", "Full-body cardio and strength", "cardio",
                        "[\"back\", \"legs\", \"cardiovascular\"]", "rowing machine", "intermediate",
                        "Drive with legs, lean back slightly, pull handles to chest."),

                new ExerciseType("Jumping Jacks", "Simple cardio exercise", "cardio",
                        "[\"legs\", \"shoulders\", \"cardiovascular\"]", "none", "beginner",
                        "Jump while spreading legs and raising arms overhead."),

                new ExerciseType("Burpees", "High-intensity full-body exercise", "cardio",
                        "[\"full body\", \"cardiovascular\"]", "none", "advanced",
                        "Squat, jump back to plank, do push-up, jump forward, jump up."),

                new ExerciseType("High Knees", "Running in place with high knee lift", "cardio",
                        "[\"legs\", \"cardiovascular\"]", "none", "beginner",
                        "Run in place bringing knees up to waist level."),

                new ExerciseType("Jump Rope", "Classic cardio exercise", "cardio",
                        "[\"calves\", \"shoulders\", \"cardiovascular\"]", "jump rope", "beginner",
                        "Jump over rope with both feet, maintain light bounce."),

                // Flexibility Exercises
                new ExerciseType("Forward Fold", "Hamstring and back stretch", "flexibility",
                        "[\"hamstrings\", \"lower back\"]", "none", "beginner",
                        "Bend forward from hips, let arms hang down, hold for 30 seconds."),

                new ExerciseType("Pigeon Pose", "Hip flexor and glute stretch", "flexibility",
                        "[\"hip flexors\", \"glutes\"]", "none", "intermediate",
                        "Bring one leg forward bent, extend other leg back, hold stretch."),

                new ExerciseType("Cat-Cow Stretch", "Spinal mobility exercise", "flexibility",
                        "[\"spine\", \"core\"]", "none", "beginner",
                        "On hands and knees, alternate arching and rounding spine."),

                new ExerciseType("Shoulder Rolls", "Shoulder mobility exercise", "flexibility",
                        "[\"shoulders\", \"upper back\"]", "none", "beginner",
                        "Roll shoulders backward and forward in controlled motion."),

                new ExerciseType("Hip Circles", "Hip mobility exercise", "flexibility",
                        "[\"hips\", \"core\"]", "none", "beginner",
                        "Stand and rotate hips in circular motion both directions."),

                new ExerciseType("Quad Stretch", "Quadriceps flexibility", "flexibility",
                        "[\"quadriceps\"]", "none", "beginner",
                        "Pull heel to glutes while standing, hold for 30 seconds each leg."),

                // Sports Activities
                new ExerciseType("Basketball", "Team sport activity", "sports",
                        "[\"full body\", \"cardiovascular\"]", "basketball, court", "intermediate",
                        "Dribbling, shooting, and running sport. Great cardio workout."),

                new ExerciseType("Tennis", "Racquet sport", "sports",
                        "[\"shoulders\", \"core\", \"legs\"]", "tennis racquet, court", "intermediate",
                        "Full-body sport involving running, pivoting, and racquet swings."),

                new ExerciseType("Soccer", "Football/soccer activity", "sports",
                        "[\"legs\", \"cardiovascular\", \"core\"]", "soccer ball, field", "intermediate",
                        "Running-intensive sport with kicking and ball control."),

                new ExerciseType("Volleyball", "Net sport activity", "sports",
                        "[\"shoulders\", \"legs\", \"core\"]", "volleyball, net", "intermediate",
                        "Involves jumping, hitting, and quick lateral movements."),

                new ExerciseType("Rock Climbing", "Climbing activity", "sports",
                        "[\"full body\", \"grip strength\"]", "climbing wall or rock face", "advanced",
                        "Full-body workout requiring strength, endurance, and technique.")
        );
    }
}