

class Todo {
    selectors = {
        root: "[data-js-todo]",
        newTaskForm: "[data-js-todo-new-task-form]",
        newTaskInput: "[data-js-todo-new-task-input]",
        searchTaskForm: "[data-js-todo-search-task-form]",
        searchTaskInput: "[data-js-todo-search-task-input]",
        totalTasks: "[data-js-todo-total-tasks]",
        deleteAllButton: "[data-js-todo-delete-all-button]",
        todoList: "[data-js-todo-list]",
        todoItem: "[data-js-todo-item]",
        todoItemLabel: "[data-js-todo-item-label]",
        todoItemDeleteButton: "[data-js-todo-item-delete-button]",
        todoEmptyMessage: "[data-js-todo-empty-message]",
        todoItemCheckbox: "[data-js-todo-item-checkbox]"
        
    }

    stateClasses = {
        isVisible: "is-visible",
        isDisappearing: "is-disappearing"
    }
    localStorageKey = "todo-items"

    constructor() {
       this.rootElement = document.querySelector(this.selectors.root)

    this.newTaskFormElement = this.rootElement.querySelector(this.selectors.newTaskForm)
    this.newTaskInputElement = this.newTaskFormElement.querySelector(this.selectors.newTaskInput)

    this.searchTaskFormElement = this.rootElement.querySelector(this.selectors.searchTaskForm)
    this.searchTaskInputElement = this.searchTaskFormElement.querySelector(this.selectors.searchTaskInput)

    this.totalTasksElement = this.rootElement.querySelector(this.selectors.totalTasks)
    this.deleteAllButtonElement = this.rootElement.querySelector(this.selectors.deleteAllButton)
    this.todoListElement = this.rootElement.querySelector(this.selectors.todoList)
    this.emptyMessageElement = this.rootElement.querySelector(this.selectors.todoEmptyMessage)

    this.state = {
        items: this.getItemsFromLocalStorage(),
        filteredItems: null,
        searchQuery: ''
    }
    this.render()
    this.createEvents()

    }
    getItemsFromLocalStorage() {
       const rawData = localStorage.getItem(this.localStorageKey)
       if(!rawData) {
        return []
       }
       try {
        const parsedData = JSON.parse(rawData)
        return Array.isArray(parsedData) ? parsedData : []
       }
       catch {
        console.error("Pasrsing data error in parsing todo items")
        return []
       }
    }
    saveItemsToLocalStorage() {
        localStorage.setItem(
            this.localStorageKey,
            JSON.stringify(this.state.items)
        )
    }
    render() {
        this.totalTasksElement.textContent = this.state.items.length
        this.deleteAllButtonElement.classList.toggle(this.stateClasses.isVisible, this.state.items.length > 0)
        const items = this.state.filteredItems ?? this.state.items
        
        this.todoListElement.innerHTML = items.map(({id, title, isChecked}) => {
            
           const taskItemHTML =  `
            <li class="todo__item todo-item"
            data-js-todo-item>
                <input type="checkbox"
                 class="todo-item__checkbox"
                 type="checkbox"
                 id="${id}"
                 ${isChecked ? "checked" : ''
                
                 }
                 data-js-todo-item-checkbox
                 />
                 <label for="${id}"
                  class="todo-item__label"
                  data-js-todo-item-label>
                  ${title}
                </label>
                <button
                type="button"
                class="todo-item__delete-button"
                aria-label="Delete"
                title="Delete"
                data-js-todo-item-delete-button
                >
<svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M11 1L1 11M1 1L11 11" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="#757575"/>
</svg>

                </button>

            </li>
            `
            return taskItemHTML
        }).join("")

        const isEmptryFilteredItems = this.state.filteredItems?.length === 0
        const isEmptryItems = this.state.items?.length === 0

        this.emptyMessageElement.textContent = isEmptryFilteredItems ? "Нужных задач не найдено" : isEmptryItems ? "Добавьте задачи! Сейчас их нет": ""
    }

    addItem(title) {
        this.state.items.push(
            {
                id: crypto?.randomUUID() ?? Date.now().toString(),
                title: title,
                isChecked: false
            }
        )
        this.saveItemsToLocalStorage()
        this.render()
    }

    deleteItem(id) {
      this.state.items = this.state.items.filter((item) => {
        return item.id !== id
      })
      console.log(this.state.items)
      this.saveItemsToLocalStorage()
      this.render()
    }

    toggleChecekdState(id) {
        this.state.items = this.state.items.map((item) => {
            if(item.id === id) {
                console.log(item.isChecked)
                return {
                    ...item,
                    isChecked: !item.isChecked,
                    datail: "rewrote"
                }
            }
            
            return item
        })
        console.log(this.state.items)
        this.saveItemsToLocalStorage()
        this.render()
    }
    filter() {
        const queryFormated = this.state.searchQuery.toLowerCase()
        this.state.filteredItems = this.state.items.filter(({title}) => {
            const titleFormated = title.toLowerCase()
            const result = titleFormated.includes(queryFormated)
            console.log(result)
            return titleFormated.includes(queryFormated)

        })
        this.render()
    }
    resetFilter() {
        this.state.filteredItems = null
        this.state.searchQuery = ""
        this.render()
    }

    createNewTaskFormSubmit = (event) => {
        event.preventDefault()

        const newItemTitle = this.newTaskInputElement.value
        if(newItemTitle.trim().length > 0) {

            this.addItem(newItemTitle)
            this.saveItemsToLocalStorage()
            this.render()
            this.newTaskInputElement.value = ""
        }
    }
    onSearchTaskFormSubmit = (event)  => {
        event.preventDefault()
    }
    
    onSearchInputTaskChange = ({target}) => {
        const value = target.value.trim()
        
        if(value.length > 0) {
            this.state.searchQuery = value
            this.filter()

        }
        else {
            this.resetFilter()
        }
    }

    onDeleteAllButtonClick = (event) => {
        const isConfirmed = confirm("Ты действительно хочешь удалить все задачи?")
        if(isConfirmed) {
            this.state.items = []
            this.saveItemsToLocalStorage()
            this.render()
        }

    }
    onClick = ({target}) => {
     if(target.matches(this.selectors.todoItemDeleteButton)) {
        const itemElement = target.closest(this.selectors.todoItem)
        const itemCheckboxElement = itemElement.querySelector(this.selectors.todoItemCheckbox)
        itemElement.classList.add(this.stateClasses.isDisappearing)
        setTimeout(() => {
            this.deleteItem(itemCheckboxElement.id)

        }, 400)
        
     }   
    }
    onChange = ({target}) => {
        console.log(target)
        if(target.matches(this.selectors.todoItemCheckbox)) {
            this.toggleChecekdState(target.id)
        }
    }

    createEvents() {
        this.newTaskFormElement.addEventListener("submit", this.createNewTaskFormSubmit)
        this.searchTaskFormElement.addEventListener("submit", this.onSearchTaskFormSubmit)
        this.searchTaskInputElement.addEventListener("input", this.onSearchInputTaskChange)
        this.deleteAllButtonElement.addEventListener("click", this.onDeleteAllButtonClick )
        this.todoListElement.addEventListener("click", this.onClick)
        this.todoListElement.addEventListener("change", this.onChange)
    }
 }

new Todo()