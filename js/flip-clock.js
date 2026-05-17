/**
 * 数字时钟模块
 * 实现数字滚动变化效果
 */
class FlipClock {
    constructor(container, options = {}) {
        this.container = container;
        this.intDigits = options.intDigits || 1;
        this.decDigits = options.decDigits || 2;
        this.currentDigits = {};
        this.cards = [];

        this.init();
    }

    /**
     * 初始化时钟
     */
    init() {
        this.container.innerHTML = '';
        this.container.style.display = 'flex';
        this.container.style.alignItems = 'center';
        this.cards = [];
        this.currentDigits = {};

        let cardIndex = 0;

        // 创建整数部分
        for (let i = 0; i < this.intDigits; i++) {
            const card = this.createCard(cardIndex);
            this.container.appendChild(card);
            this.cards.push(card);
            cardIndex++;
        }

        // 创建小数点
        const decimal = document.createElement('div');
        decimal.className = 'decimal';
        decimal.textContent = '.';
        this.container.appendChild(decimal);

        // 创建小数部分
        for (let i = 0; i < this.decDigits; i++) {
            const card = this.createCard(cardIndex);
            this.container.appendChild(card);
            this.cards.push(card);
            cardIndex++;
        }
    }

    /**
     * 创建单个数字卡片
     */
    createCard(index) {
        const card = document.createElement('div');
        card.className = 'flip-card';
        card.dataset.index = index;

        const number = document.createElement('div');
        number.className = 'flip-card-number';
        number.textContent = '0';

        card.appendChild(number);
        return card;
    }

    /**
     * 更新显示的数字
     */
    update(value) {
        // 格式化数字，确保整数部分补零
        const formatted = value.toFixed(this.decDigits);
        const parts = formatted.split('.');
        const intPart = parts[0].padStart(this.intDigits, '0');
        const decPart = parts[1] || '';
        const digits = intPart + decPart;

        // 更新每个卡片
        this.cards.forEach((card, index) => {
            if (index < digits.length) {
                const newDigit = digits[index];
                const oldDigit = this.currentDigits[index];

                if (oldDigit !== newDigit) {
                    this.animateCard(card, newDigit);
                    this.currentDigits[index] = newDigit;
                }
            }
        });
    }

    /**
     * 卡片滚动动画
     */
    animateCard(card, newDigit) {
        const number = card.querySelector('.flip-card-number');

        // 移除旧动画类
        card.classList.remove('rolling', 'rolling-down');

        // 强制重排
        void card.offsetHeight;

        // 更新数字
        number.textContent = newDigit;

        // 添加动画类
        card.classList.add('rolling');

        // 动画结束后移除类
        setTimeout(() => {
            card.classList.remove('rolling');
        }, 400);
    }

    /**
     * 设置显示格式
     */
    setFormat(intDigits, decDigits) {
        if (this.intDigits !== intDigits || this.decDigits !== decDigits) {
            this.intDigits = intDigits;
            this.decDigits = decDigits;
            this.init();
        }
    }
}
