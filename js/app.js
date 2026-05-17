/**
 * 主应用模块
 */
const app = {
    // 当前显示的周期
    currentCycle: 'second',

    // 翻页时钟实例
    flipClock: null,

    // 动画定时器
    animationTimer: null,

    // 每秒成本（缓存）
    perSecond: 0,

    // 上次检查的费用数据
    lastExpensesHash: '',

    /**
     * 初始化应用
     */
    init() {
        // 计算每秒成本
        this.calculatePerSecond();

        // 初始化翻页时钟
        const flipClockContainer = document.getElementById('flipClock');
        this.flipClock = new FlipClock(flipClockContainer, {
            intDigits: 1,
            decDigits: 4
        });

        // 更新UI
        this.updateDisplay();
        this.updateTotal();

        // 开始动画
        this.startAnimation();

        // 监听localStorage变化（跨页面通信）
        window.addEventListener('storage', (e) => {
            if (e.key === Storage.KEYS.EXPENSES) {
                console.log('Storage event detected');
                this.onSettingsChanged();
            }
        });

        // 监听页面可见性变化（从设置页面返回时）
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                console.log('Page became visible');
                this.onSettingsChanged();
            }
        });

        // 监听窗口焦点（从设置页面返回时）
        window.addEventListener('focus', () => {
            console.log('Window focused');
            this.onSettingsChanged();
        });

        // 定期检查设置变化（备用方案）
        this.lastExpensesHash = JSON.stringify(Storage.getExpenses());
        setInterval(() => {
            this.checkSettingsChanged();
        }, 500); // 每500ms检查一次
    },

    /**
     * 检查设置是否变化
     */
    checkSettingsChanged() {
        const expenses = Storage.getExpenses();
        const hash = JSON.stringify(expenses);

        if (hash !== this.lastExpensesHash) {
            console.log('Settings changed detected by polling');
            this.lastExpensesHash = hash;
            this.onSettingsChanged();
        }
    },

    /**
     * 设置变化时的处理
     */
    onSettingsChanged() {
        // 重新计算每秒成本
        this.calculatePerSecond();

        // 更新UI
        this.updateDisplay();
        this.updateTotal();
    },

    /**
     * 计算每秒成本
     */
    calculatePerSecond() {
        const expenses = Storage.getExpenses();
        this.perSecond = Calculator.calculatePerSecond(expenses);
        console.log('Calculated perSecond:', this.perSecond);
    },

    /**
     * 切换周期
     */
    switchCycle(cycle) {
        this.currentCycle = cycle;

        // 更新按钮状态
        document.querySelectorAll('.cycle-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.cycle === cycle);
        });

        // 更新标签
        const labels = {
            second: '每秒消耗',
            minute: '每分钟消耗',
            hour: '每小时消耗',
            day: '每天消耗',
            week: '每周消耗',
            month: '每月消耗',
            year: '每年消耗'
        };
        document.getElementById('clockLabel').textContent = labels[cycle];

        // 更新翻页时钟格式
        this.updateClockFormat();

        // 更新显示
        this.updateDisplay();
    },

    /**
     * 更新时钟格式
     */
    updateClockFormat() {
        switch (this.currentCycle) {
            case 'second':
                this.flipClock.setFormat(1, 4);
                break;
            case 'minute':
                this.flipClock.setFormat(1, 2);
                break;
            case 'hour':
                this.flipClock.setFormat(2, 2);
                break;
            case 'day':
                this.flipClock.setFormat(3, 2);
                break;
            case 'week':
                this.flipClock.setFormat(4, 2);
                break;
            case 'month':
                this.flipClock.setFormat(4, 2);
                break;
            case 'year':
                this.flipClock.setFormat(5, 2);
                break;
        }
    },

    /**
     * 开始动画
     */
    startAnimation() {
        // 每秒更新
        this.animationTimer = setInterval(() => {
            this.updateDisplay();
            this.updateTotal();
        }, 1000);
    },

    /**
     * 获取当前周期的金额
     */
    getCurrentAmount() {
        switch (this.currentCycle) {
            case 'second':
                return this.perSecond;
            case 'minute':
                return this.perSecond * 60;
            case 'hour':
                return this.perSecond * 3600;
            case 'day':
                return this.perSecond * 86400;
            case 'week':
                return this.perSecond * 604800;
            case 'month':
                return this.perSecond * 2592000;
            case 'year':
                return this.perSecond * 31536000;
            default:
                return this.perSecond;
        }
    },

    /**
     * 更新显示
     */
    updateDisplay() {
        const value = this.getCurrentAmount();
        this.flipClock.update(value);
    },

    /**
     * 更新总消耗
     */
    updateTotal() {
        const startDate = Storage.getStartDate();
        const total = Calculator.calculateTotalElapsed(startDate, this.perSecond);

        document.getElementById('totalAmount').textContent = `¥${total.cost.toFixed(2)}`;
        document.getElementById('totalTime').textContent =
            Calculator.formatTime(total.days, total.hours, total.minutes, total.secs);

        // 更新状态信息
        this.updateStatusInfo();
    },

    /**
     * 更新状态信息
     */
    updateStatusInfo() {
        const statusEl = document.getElementById('statusInfo');
        if (statusEl) {
            const expenses = Storage.getExpenses();
            statusEl.textContent = `${expenses.length}个费用项 | 每秒 ¥${this.perSecond.toFixed(6)}`;
        }
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
