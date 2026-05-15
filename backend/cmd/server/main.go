package main

import (
	"log"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/industrix/todo-backend/internal/config"
	"github.com/industrix/todo-backend/internal/handler"
	"github.com/industrix/todo-backend/internal/model"
	"github.com/industrix/todo-backend/internal/repository"
	"github.com/industrix/todo-backend/internal/service"
	"gorm.io/gorm"
)

func main() {
	cfg := config.Load()
	db := cfg.ConnectDB()

	// Auto migrate models
	if err := db.AutoMigrate(&model.Category{}, &model.Todo{}); err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// Seed default categories if empty
	seedCategories(db)

	// Initialize layers
	categoryRepo := repository.NewCategoryRepository(db)
	todoRepo := repository.NewTodoRepository(db)

	categorySvc := service.NewCategoryService(categoryRepo)
	todoSvc := service.NewTodoService(todoRepo, categoryRepo)

	categoryHandler := handler.NewCategoryHandler(categorySvc)
	todoHandler := handler.NewTodoHandler(todoSvc)

	// Router
	r := gin.Default()

	// CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://localhost:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept"},
		AllowCredentials: true,
	}))

	api := r.Group("/api")
	{
		todos := api.Group("/todos")
		{
			todos.GET("", todoHandler.GetAll)
			todos.POST("", todoHandler.Create)
			todos.GET("/:id", todoHandler.GetByID)
			todos.PUT("/:id", todoHandler.Update)
			todos.DELETE("/:id", todoHandler.Delete)
			todos.PATCH("/:id/complete", todoHandler.ToggleComplete)
		}

		categories := api.Group("/categories")
		{
			categories.GET("", categoryHandler.GetAll)
			categories.POST("", categoryHandler.Create)
			categories.GET("/:id", categoryHandler.GetByID)
			categories.PUT("/:id", categoryHandler.Update)
			categories.DELETE("/:id", categoryHandler.Delete)
		}
	}

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	log.Printf("Server running on :%s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}

func seedCategories(db *gorm.DB) {
	var count int64
	db.Model(&model.Category{}).Count(&count)
	if count > 0 {
		return
	}
	categories := []model.Category{
		{Name: "Work", Color: "#3B82F6"},
		{Name: "Personal", Color: "#10B981"},
		{Name: "Shopping", Color: "#F59E0B"},
		{Name: "Health", Color: "#EF4444"},
	}
	for _, cat := range categories {
		db.Create(&cat)
	}
	log.Println("Default categories seeded")
}
