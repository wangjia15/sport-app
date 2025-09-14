package com.sportapp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sportapp.entity.ExerciseType;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * Mapper interface for ExerciseType entity
 */
@Mapper
public interface ExerciseTypeMapper extends BaseMapper<ExerciseType> {

    /**
     * Find exercise types by category
     */
    @Select("SELECT * FROM exercise_types WHERE category = #{category} AND deleted = 0 ORDER BY name")
    List<ExerciseType> findByCategory(@Param("category") String category);

    /**
     * Find predefined (non-custom) exercise types
     */
    @Select("SELECT * FROM exercise_types WHERE is_custom = 0 AND deleted = 0 ORDER BY category, name")
    List<ExerciseType> findPredefined();

    /**
     * Find custom exercise types created by specific user
     */
    @Select("SELECT * FROM exercise_types WHERE is_custom = 1 AND created_by = #{userId} AND deleted = 0 ORDER BY name")
    List<ExerciseType> findCustomByUserId(@Param("userId") Long userId);

    /**
     * Find all exercise types accessible to a user (predefined + their custom ones)
     */
    @Select("SELECT * FROM exercise_types WHERE (is_custom = 0 OR created_by = #{userId}) AND deleted = 0 ORDER BY category, name")
    List<ExerciseType> findAccessibleByUserId(@Param("userId") Long userId);

    /**
     * Search exercise types by name or description
     */
    @Select("SELECT * FROM exercise_types WHERE " +
            "(LOWER(name) LIKE LOWER(#{searchTerm}) OR LOWER(description) LIKE LOWER(#{searchTerm})) " +
            "AND (is_custom = 0 OR created_by = #{userId}) " +
            "AND deleted = 0 " +
            "ORDER BY " +
            "CASE WHEN LOWER(name) LIKE LOWER(#{searchTerm}) THEN 1 ELSE 2 END, " +
            "name")
    List<ExerciseType> searchAccessibleByUserIdAndTerm(@Param("userId") Long userId, @Param("searchTerm") String searchTerm);

    /**
     * Find exercise types by difficulty level
     */
    @Select("SELECT * FROM exercise_types WHERE " +
            "difficulty_level = #{difficultyLevel} " +
            "AND (is_custom = 0 OR created_by = #{userId}) " +
            "AND deleted = 0 " +
            "ORDER BY category, name")
    List<ExerciseType> findByDifficultyLevel(@Param("userId") Long userId, @Param("difficultyLevel") String difficultyLevel);

    /**
     * Find exercise types that require specific equipment
     */
    @Select("SELECT * FROM exercise_types WHERE " +
            "(equipment_needed IS NULL OR equipment_needed = '' OR equipment_needed = 'none') " +
            "AND (is_custom = 0 OR created_by = #{userId}) " +
            "AND deleted = 0 " +
            "ORDER BY category, name")
    List<ExerciseType> findNoEquipmentByUserId(@Param("userId") Long userId);

    /**
     * Count custom exercise types by user
     */
    @Select("SELECT COUNT(*) FROM exercise_types WHERE created_by = #{userId} AND is_custom = 1 AND deleted = 0")
    int countCustomByUserId(@Param("userId") Long userId);
}