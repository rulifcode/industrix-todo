package tests

import (
	"errors"
	"testing"
	"time"

	"github.com/industrix/todo-backend/internal/model"
	"github.com/industrix/todo-backend/internal/service"
)

// ─── Mock Repositories ───────────────────────────────────────────────────────

type mockTodoRepo struct {
	todos  map[uint]*model.Todo
	nextID uint
}

func newMockTodoRepo() *mockTodoRepo {
	return &mockTodoRepo{todos: make(map[uint]*model.Todo), nextID: 1}
}

func (m *mockTodoRepo) FindAll(filter model.TodoFilter) ([]model.Todo, int64, error) {
	var result []model.Todo
	for _, t := range m.todos {
		if filter.Search != "" && t.Title != filter.Search {
			continue
		}
		if filter.Completed != nil && t.Completed != *filter.Completed {
			continue
		}
		result = append(result, *t)
	}
	return result, int64(len(result)), nil
}

func (m *mockTodoRepo) FindByID(id uint) (*model.Todo, error) {
	t, ok := m.todos[id]
	if !ok {
		return nil, errors.New("not found")
	}
	return t, nil
}

func (m *mockTodoRepo) Create(todo *model.Todo) error {
	todo.ID = m.nextID
	todo.CreatedAt = time.Now()
	todo.UpdatedAt = time.Now()
	m.todos[m.nextID] = todo
	m.nextID++
	return nil
}

func (m *mockTodoRepo) Update(todo *model.Todo) error {
	if _, ok := m.todos[todo.ID]; !ok {
		return errors.New("not found")
	}
	todo.UpdatedAt = time.Now()
	m.todos[todo.ID] = todo
	return nil
}

func (m *mockTodoRepo) Delete(id uint) error {
	if _, ok := m.todos[id]; !ok {
		return errors.New("not found")
	}
	delete(m.todos, id)
	return nil
}

func (m *mockTodoRepo) ToggleComplete(id uint) (*model.Todo, error) {
	t, ok := m.todos[id]
	if !ok {
		return nil, errors.New("not found")
	}
	t.Completed = !t.Completed
	return t, nil
}

type mockCategoryRepo struct {
	categories map[uint]*model.Category
}

func newMockCategoryRepo() *mockCategoryRepo {
	return &mockCategoryRepo{
		categories: map[uint]*model.Category{
			1: {ID: 1, Name: "Work", Color: "#3B82F6"},
		},
	}
}

func (m *mockCategoryRepo) FindAll() ([]model.Category, error) {
	var result []model.Category
	for _, c := range m.categories {
		result = append(result, *c)
	}
	return result, nil
}

func (m *mockCategoryRepo) FindByID(id uint) (*model.Category, error) {
	c, ok := m.categories[id]
	if !ok {
		return nil, errors.New("not found")
	}
	return c, nil
}

func (m *mockCategoryRepo) Create(c *model.Category) error {
	m.categories[c.ID] = c
	return nil
}

func (m *mockCategoryRepo) Update(c *model.Category) error {
	m.categories[c.ID] = c
	return nil
}

func (m *mockCategoryRepo) Delete(id uint) error {
	delete(m.categories, id)
	return nil
}

func (m *mockCategoryRepo) ExistsByName(name string, excludeID *uint) (bool, error) {
	for _, c := range m.categories {
		if c.Name == name {
			if excludeID != nil && c.ID == *excludeID {
				continue
			}
			return true, nil
		}
	}
	return false, nil
}

// ─── Todo Service Tests ───────────────────────────────────────────────────────

func newTodoService() service.TodoService {
	return service.NewTodoService(newMockTodoRepo(), newMockCategoryRepo())
}

func TestTodoService_Create_Success(t *testing.T) {
	svc := newTodoService()
	req := model.CreateTodoRequest{
		Title:       "Test Todo",
		Description: "Test description",
		Priority:    model.PriorityHigh,
	}
	todo, err := svc.Create(req)
	if err != nil {
		t.Fatalf("expected no error, got: %v", err)
	}
	if todo.Title != req.Title {
		t.Errorf("expected title %q, got %q", req.Title, todo.Title)
	}
	if todo.Priority != model.PriorityHigh {
		t.Errorf("expected priority high, got %s", todo.Priority)
	}
	if todo.Completed {
		t.Error("new todo should not be completed")
	}
}

func TestTodoService_Create_DefaultPriority(t *testing.T) {
	svc := newTodoService()
	req := model.CreateTodoRequest{Title: "No Priority Todo"}
	todo, err := svc.Create(req)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if todo.Priority != model.PriorityMedium {
		t.Errorf("expected default priority medium, got %s", todo.Priority)
	}
}

func TestTodoService_Create_WithValidCategory(t *testing.T) {
	svc := newTodoService()
	catID := uint(1)
	req := model.CreateTodoRequest{
		Title:      "Categorized Todo",
		CategoryID: &catID,
	}
	todo, err := svc.Create(req)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if todo.CategoryID == nil || *todo.CategoryID != catID {
		t.Errorf("expected category_id %d", catID)
	}
}

func TestTodoService_Create_WithInvalidCategory(t *testing.T) {
	svc := newTodoService()
	badID := uint(999)
	req := model.CreateTodoRequest{
		Title:      "Bad Category Todo",
		CategoryID: &badID,
	}
	_, err := svc.Create(req)
	if err == nil {
		t.Fatal("expected error for invalid category, got nil")
	}
	if err.Error() != "category not found" {
		t.Errorf("expected 'category not found', got %q", err.Error())
	}
}

func TestTodoService_GetByID_NotFound(t *testing.T) {
	svc := newTodoService()
	_, err := svc.GetByID(999)
	if err == nil {
		t.Fatal("expected error for missing todo")
	}
}

func TestTodoService_Update_Success(t *testing.T) {
	svc := newTodoService()
	todo, _ := svc.Create(model.CreateTodoRequest{Title: "Original"})

	newTitle := "Updated Title"
	updated, err := svc.Update(todo.ID, model.UpdateTodoRequest{Title: newTitle})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if updated.Title != newTitle {
		t.Errorf("expected %q, got %q", newTitle, updated.Title)
	}
}

func TestTodoService_Update_NotFound(t *testing.T) {
	svc := newTodoService()
	_, err := svc.Update(999, model.UpdateTodoRequest{Title: "Ghost"})
	if err == nil {
		t.Fatal("expected error for missing todo")
	}
}

func TestTodoService_Delete_Success(t *testing.T) {
	svc := newTodoService()
	todo, _ := svc.Create(model.CreateTodoRequest{Title: "To Delete"})
	if err := svc.Delete(todo.ID); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	_, err := svc.GetByID(todo.ID)
	if err == nil {
		t.Fatal("expected error after deletion")
	}
}

func TestTodoService_Delete_NotFound(t *testing.T) {
	svc := newTodoService()
	err := svc.Delete(999)
	if err == nil {
		t.Fatal("expected error for missing todo")
	}
}

func TestTodoService_ToggleComplete(t *testing.T) {
	svc := newTodoService()
	todo, _ := svc.Create(model.CreateTodoRequest{Title: "Toggle Me"})
	if todo.Completed {
		t.Fatal("should start incomplete")
	}
	toggled, err := svc.ToggleComplete(todo.ID)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if !toggled.Completed {
		t.Error("should be completed after toggle")
	}
}

func TestTodoService_GetAll_Pagination(t *testing.T) {
	svc := newTodoService()
	for i := 0; i < 5; i++ {
		svc.Create(model.CreateTodoRequest{Title: "Todo"})
	}
	result, err := svc.GetAll(model.TodoFilter{Page: 1, Limit: 2})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if result.Pagination.Total != 5 {
		t.Errorf("expected total 5, got %d", result.Pagination.Total)
	}
	if result.Pagination.TotalPages != 3 {
		t.Errorf("expected 3 pages, got %d", result.Pagination.TotalPages)
	}
}

// ─── Category Service Tests ───────────────────────────────────────────────────

func newCategoryService() service.CategoryService {
	return service.NewCategoryService(newMockCategoryRepo())
}

func TestCategoryService_Create_Success(t *testing.T) {
	svc := newCategoryService()
	cat, err := svc.Create(model.CreateCategoryRequest{Name: "Study", Color: "#8B5CF6"})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if cat.Name != "Study" {
		t.Errorf("expected name Study, got %s", cat.Name)
	}
}

func TestCategoryService_Create_DuplicateName(t *testing.T) {
	svc := newCategoryService()
	_, err := svc.Create(model.CreateCategoryRequest{Name: "Work", Color: "#000"})
	if err == nil {
		t.Fatal("expected error for duplicate name")
	}
}

func TestCategoryService_Delete_NotFound(t *testing.T) {
	svc := newCategoryService()
	err := svc.Delete(999)
	if err == nil {
		t.Fatal("expected error for missing category")
	}
}
