package handler

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/industrix/todo-backend/internal/model"
	"github.com/industrix/todo-backend/internal/service"
)

type TodoHandler struct {
	service service.TodoService
}

func NewTodoHandler(s service.TodoService) *TodoHandler {
	return &TodoHandler{service: s}
}

func (h *TodoHandler) GetAll(c *gin.Context) {
	filter := model.TodoFilter{
		Search:    c.Query("search"),
		Priority:  c.Query("priority"),
		SortBy:    c.Query("sort_by"),
		SortOrder: c.Query("sort_order"),
	}

	// Parse page and limit
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	filter.Page = page
	filter.Limit = limit

	// Parse completed filter
	if completedStr := c.Query("completed"); completedStr != "" {
		completed := completedStr == "true"
		filter.Completed = &completed
	}

	// Parse category_id filter
	if categoryIDStr := c.Query("category_id"); categoryIDStr != "" {
		categoryID, err := strconv.ParseUint(categoryIDStr, 10, 32)
		if err == nil {
			id := uint(categoryID)
			filter.CategoryID = &id
		}
	}

	result, err := h.service.GetAll(filter)
	if err != nil {
		c.JSON(http.StatusInternalServerError, model.ErrorResponse{Error: "Failed to fetch todos"})
		return
	}
	c.JSON(http.StatusOK, result)
}

func (h *TodoHandler) GetByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, model.ErrorResponse{Error: "Invalid ID"})
		return
	}
	todo, err := h.service.GetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, model.ErrorResponse{Error: "Todo not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": todo})
}

func (h *TodoHandler) Create(c *gin.Context) {
	var req model.CreateTodoRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, model.ErrorResponse{Error: "Validation failed", Message: err.Error()})
		return
	}
	todo, err := h.service.Create(req)
	if err != nil {
		status := http.StatusInternalServerError
		if err.Error() == "category not found" {
			status = http.StatusBadRequest
		}
		c.JSON(status, model.ErrorResponse{Error: err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"data": todo, "message": "Todo created"})
}

func (h *TodoHandler) Update(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, model.ErrorResponse{Error: "Invalid ID"})
		return
	}
	var req model.UpdateTodoRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, model.ErrorResponse{Error: "Validation failed", Message: err.Error()})
		return
	}
	todo, err := h.service.Update(uint(id), req)
	if err != nil {
		status := http.StatusInternalServerError
		if err.Error() == "todo not found" {
			status = http.StatusNotFound
		} else if err.Error() == "category not found" {
			status = http.StatusBadRequest
		}
		c.JSON(status, model.ErrorResponse{Error: err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": todo, "message": "Todo updated"})
}

func (h *TodoHandler) Delete(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, model.ErrorResponse{Error: "Invalid ID"})
		return
	}
	if err := h.service.Delete(uint(id)); err != nil {
		status := http.StatusInternalServerError
		if err.Error() == "todo not found" {
			status = http.StatusNotFound
		}
		c.JSON(status, model.ErrorResponse{Error: err.Error()})
		return
	}
	c.JSON(http.StatusOK, model.SuccessResponse{Message: "Todo deleted"})
}

func (h *TodoHandler) ToggleComplete(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, model.ErrorResponse{Error: "Invalid ID"})
		return
	}
	todo, err := h.service.ToggleComplete(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, model.ErrorResponse{Error: "Todo not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": todo, "message": "Todo status toggled"})
}
