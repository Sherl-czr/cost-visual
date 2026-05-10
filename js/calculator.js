/**
 * 成本计算模块
 */
const Calculator = {
    /**
     * 计算每秒成本
     * 直接用各周期的实际天数计算
     */
    calculatePerSecond(expenses) {
        let totalPerSecond = 0;

        expenses.forEach(expense => {
            let perSecond = 0;
            switch (expense.cycle) {
                case 'daily':
                    perSecond = expense.amount / (24 * 60 * 60); // 1天 = 86400秒
                    break;
                case 'weekly':
                    perSecond = expense.amount / (7 * 24 * 60 * 60); // 7天 = 604800秒
                    break;
                case 'monthly':
                    perSecond = expense.amount / (30 * 24 * 60 * 60); // 30天 = 2592000秒
                    break;
                case 'yearly':
                    perSecond = expense.amount / (365 * 24 * 60 * 60); // 365天 = 31536000秒
                    break;
            }
            totalPerSecond += perSecond;
        });

        return totalPerSecond;
    },

    /**
     * 计算各时间维度的成本
     */
    calculateAll(expenses) {
        const perSecond = this.calculatePerSecond(expenses);

        return {
            perSecond: perSecond,
            perMinute: perSecond * 60,
            perHour: perSecond * 3600,
            perDay: perSecond * 86400,
            perMonth: perSecond * 86400 * 30,
            perYear: perSecond * 86400 * 365
        };
    },

    /**
     * 计算从开始日期到现在的总消耗
     */
    calculateTotalElapsed(startDate, perSecond) {
        const start = new Date(startDate);
        const now = new Date();
        const elapsedSeconds = Math.floor((now - start) / 1000);
        const totalCost = elapsedSeconds * perSecond;

        return {
            seconds: elapsedSeconds,
            cost: totalCost,
            days: Math.floor(elapsedSeconds / 86400),
            hours: Math.floor((elapsedSeconds % 86400) / 3600),
            minutes: Math.floor((elapsedSeconds % 3600) / 60),
            secs: elapsedSeconds % 60
        };
    },

    /**
     * 格式化金额显示
     */
    formatAmount(value, decimals = 2) {
        return value.toFixed(decimals);
    },

    /**
     * 格式化时间显示
     */
    formatTime(days, hours, minutes, seconds) {
        return `${days}天 ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    },

    /**
     * 获取周期标签
     */
    getCycleLabel(cycle) {
        const labels = {
            daily: '每日',
            weekly: '每周',
            monthly: '每月',
            yearly: '每年'
        };
        return labels[cycle] || cycle;
    }
};
