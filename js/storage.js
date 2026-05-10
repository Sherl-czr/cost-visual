/**
 * 存储管理模块
 * 使用localStorage进行数据持久化
 */
const Storage = {
    KEYS: {
        EXPENSES: 'cost-visual-expenses',
        START_DATE: 'cost-visual-start-date'
    },

    /**
     * 获取费用列表
     */
    getExpenses() {
        try {
            const data = localStorage.getItem(this.KEYS.EXPENSES);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Failed to load expenses:', e);
            return [];
        }
    },

    /**
     * 保存费用列表
     */
    saveExpenses(expenses) {
        try {
            localStorage.setItem(this.KEYS.EXPENSES, JSON.stringify(expenses));
            return true;
        } catch (e) {
            console.error('Failed to save expenses:', e);
            return false;
        }
    },

    /**
     * 添加费用项
     */
    addExpense(expense) {
        const expenses = this.getExpenses();
        expenses.push({
            id: Date.now().toString(),
            ...expense,
            createdAt: new Date().toISOString()
        });
        return this.saveExpenses(expenses);
    },

    /**
     * 更新费用项
     */
    updateExpense(id, updates) {
        const expenses = this.getExpenses();
        const index = expenses.findIndex(e => e.id === id);
        if (index === -1) return false;

        expenses[index] = { ...expenses[index], ...updates };
        return this.saveExpenses(expenses);
    },

    /**
     * 删除费用项
     */
    deleteExpense(id) {
        const expenses = this.getExpenses().filter(e => e.id !== id);
        return this.saveExpenses(expenses);
    },

    /**
     * 获取开始日期
     */
    getStartDate() {
        const saved = localStorage.getItem(this.KEYS.START_DATE);
        if (saved) return saved;

        const today = new Date().toISOString().split('T')[0];
        this.setStartDate(today);
        return today;
    },

    /**
     * 设置开始日期
     */
    setStartDate(date) {
        localStorage.setItem(this.KEYS.START_DATE, date);
    },

    /**
     * 导出所有数据
     */
    exportData() {
        return {
            expenses: this.getExpenses(),
            startDate: this.getStartDate(),
            exportDate: new Date().toISOString()
        };
    },

    /**
     * 导入数据
     */
    importData(data) {
        try {
            if (data.expenses) this.saveExpenses(data.expenses);
            if (data.startDate) this.setStartDate(data.startDate);
            return true;
        } catch (e) {
            console.error('Failed to import data:', e);
            return false;
        }
    },

    /**
     * 清空所有数据
     */
    clearAll() {
        localStorage.removeItem(this.KEYS.EXPENSES);
        localStorage.removeItem(this.KEYS.START_DATE);
    }
};
