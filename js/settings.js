/**
 * 设置页面模块
 */
const settings = {
    /**
     * 初始化
     */
    init() {
        this.loadStartDate();
        this.renderExpenseList();
    },

    /**
     * 加载开始日期
     */
    loadStartDate() {
        const startDate = Storage.getStartDate();
        document.getElementById('startDate').value = startDate;
    },

    /**
     * 保存开始日期
     */
    saveStartDate() {
        const date = document.getElementById('startDate').value;
        if (date) {
            Storage.setStartDate(date);
            this.showAlert('日期已保存', 'success');
        } else {
            this.showAlert('请选择日期', 'error');
        }
    },

    /**
     * 添加费用项
     */
    addExpense() {
        const name = document.getElementById('expenseName').value.trim();
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const cycle = document.getElementById('expenseCycle').value;

        if (!name) {
            this.showAlert('请输入费用名称', 'error');
            return;
        }

        if (isNaN(amount) || amount <= 0) {
            this.showAlert('请输入有效的金额', 'error');
            return;
        }

        const success = Storage.addExpense({ name, amount, cycle });

        if (success) {
            document.getElementById('expenseName').value = '';
            document.getElementById('expenseAmount').value = '';
            this.renderExpenseList();
            this.showAlert('费用项已添加', 'success');
        } else {
            this.showAlert('添加失败', 'error');
        }
    },

    /**
     * 删除费用项
     */
    deleteExpense(id) {
        if (confirm('确定删除这个费用项吗？')) {
            const success = Storage.deleteExpense(id);
            if (success) {
                this.renderExpenseList();
                this.showAlert('已删除', 'success');
            } else {
                this.showAlert('删除失败', 'error');
            }
        }
    },

    /**
     * 编辑费用项
     */
    editExpense(id) {
        const expenses = Storage.getExpenses();
        const expense = expenses.find(e => e.id === id);
        if (!expense) return;

        document.getElementById('expenseName').value = expense.name;
        document.getElementById('expenseAmount').value = expense.amount;
        document.getElementById('expenseCycle').value = expense.cycle;

        Storage.deleteExpense(id);
        this.renderExpenseList();
    },

    /**
     * 渲染费用列表
     */
    renderExpenseList() {
        const container = document.getElementById('expenseList');
        const expenses = Storage.getExpenses();

        if (expenses.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #444; padding: 20px;">暂无费用项</p>';
            document.getElementById('monthlyTotal').textContent = '¥0.00';
            return;
        }

        container.innerHTML = expenses.map(expense => `
            <div class="expense-item">
                <div class="expense-info">
                    <span class="expense-name">${expense.name}</span>
                    <span class="expense-amount">¥${expense.amount.toFixed(2)} / ${Calculator.getCycleLabel(expense.cycle)}</span>
                </div>
                <div class="expense-actions">
                    <button class="btn btn-small btn-edit" onclick="settings.editExpense('${expense.id}')">编辑</button>
                    <button class="btn btn-small btn-delete" onclick="settings.deleteExpense('${expense.id}')">删除</button>
                </div>
            </div>
        `).join('');

        // 计算每月总计 - 直接累加月费
        let monthlyTotal = 0;
        expenses.forEach(expense => {
            switch (expense.cycle) {
                case 'daily':
                    monthlyTotal += expense.amount * 30;
                    break;
                case 'weekly':
                    monthlyTotal += expense.amount * 4;
                    break;
                case 'monthly':
                    monthlyTotal += expense.amount;
                    break;
                case 'yearly':
                    monthlyTotal += expense.amount / 12;
                    break;
            }
        });
        document.getElementById('monthlyTotal').textContent = `¥${monthlyTotal.toFixed(2)}`;
    },

    /**
     * 导出数据
     */
    exportData() {
        const data = Storage.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `cost-visual-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
        this.showAlert('导出成功', 'success');
    },

    /**
     * 导入数据
     */
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                const success = Storage.importData(data);

                if (success) {
                    this.loadStartDate();
                    this.renderExpenseList();
                    this.showAlert('导入成功', 'success');
                } else {
                    this.showAlert('导入失败', 'error');
                }
            } catch (err) {
                this.showAlert('文件格式错误', 'error');
            }
        };
        reader.readAsText(file);
        event.target.value = '';
    },

    /**
     * 清空所有数据
     */
    clearAll() {
        if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
            Storage.clearAll();
            this.loadStartDate();
            this.renderExpenseList();
            this.showAlert('数据已清空', 'success');
        }
    },

    /**
     * 显示提示信息
     */
    showAlert(message, type) {
        const alert = document.getElementById(`${type}Alert`);
        alert.textContent = message;
        alert.classList.add('show');

        setTimeout(() => {
            alert.classList.remove('show');
        }, 2000);
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    settings.init();
});
