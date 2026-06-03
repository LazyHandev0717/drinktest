const MAX_PLAYS = 2;
let currentTarget = '';

function getTodayDate() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getPlayCount(studentId) {
    const today = getTodayDate();
    const records = localStorage.getItem('playRecords');
    const data = records ? JSON.parse(records) : {};
    return data[`${today}_${studentId}`] || 0;
}

function incrementPlayCount(studentId) {
    const today = getTodayDate();
    const records = localStorage.getItem('playRecords');
    const data = records ? JSON.parse(records) : {};
    const key = `${today}_${studentId}`;
    
    if (data[key] >= MAX_PLAYS) return false;
    
    data[key] = (data[key] || 0) + 1;
    localStorage.setItem('playRecords', JSON.stringify(data));
    return true;
}

function showGameModal(target = 'flappy') {
    currentTarget = target;

    const paidConfig = {
        flappy: { amount: 2, description: '笨鸟先飞游戏' },
        dice: { amount: 4, description: '幸运骰子游戏' },
        scratch: { amount: 6, description: '刮刮乐游戏' },
        wheel: { amount: 7, description: '幸运转盘游戏' }
    };

    const select = document.getElementById('game-player-type');
    const freeOption = select.querySelector('option[value="free"]');
    const paidOption = select.querySelector('option[value="paid"]');

    const cfg = paidConfig[currentTarget] || paidConfig.flappy;
    if (paidOption) {
        paidOption.textContent = `💰 付费参与(¥${cfg.amount})`;
    }

    if (currentTarget === 'flappy') {
        if (freeOption) {
            freeOption.hidden = false;
            freeOption.disabled = false;
        }
    } else {
        if (freeOption) {
            freeOption.hidden = true;
            freeOption.disabled = true;
        }
        if (select.value === 'free') {
            select.value = 'paid';
        }
    }

    select.value = select.value || 'paid';
    select.value = select.value || 'free';
    select.value = select.value || 'stu'

document.getElementById('game-paid-id')
.value = '';
    togglePaidId();
    updateRemainingCount();


    document.getElementById('game-student-id').value = '';
    toggleStudentId();
    updateRemainingCount();
    document.getElementById('game-modal').classList.add('active');
}

function closeGameModal() {
    document.getElementById('game-modal').classList.remove('active');
    currentTarget = ''; // Keep existing behavior for closing the game modal
}

function toggleStudentId() {
    const type = document.getElementById('game-player-type').value;
    const studentIdField = document.getElementById('student-id-field');
    const remainingField = document.getElementById('remaining-field');
    
    if (type === 'free') {
        studentIdField.style.display = 'block';
        remainingField.style.display = 'block';
    } else {
        studentIdField.style.display = 'none';
        remainingField.style.display = 'none';
    }
}

function updateRemainingCount() {
    const studentId = document.getElementById('game-student-id').value.trim();
    const badge = document.getElementById('remaining-count');
    
    if (!studentId) {
        badge.textContent = '请输入学号查看';
        badge.className = 'badge badge-limited';
        return;
    }
    
    const count = getPlayCount(studentId);
    const remaining = MAX_PLAYS - count;
    
    if (remaining > 0) {
        badge.textContent = `剩余次数：${remaining}次`;
        badge.className = 'badge badge-ok';
    } else {
        badge.textContent = '今日次数已用完';
        badge.className = 'badge badge-limited';
    }
}

function startGame() {
    const playerType = document.getElementById('game-player-type').value;
    const studentId = document.getElementById('game-student-id').value.trim();

    if (!currentTarget) currentTarget = 'flappy';

    const paidConfig = {
        flappy: { amount: 2, description: '吉伊快飞游戏' },
        dice: { amount: 4, description: '幸运骰子游戏' },
        scratch: { amount: 6, description: '刮刮乐游戏' },
        wheel: { amount: 7, description: '幸运转盘游戏' }
    };

    if (playerType === 'free') {
        if (currentTarget !== 'flappy') {
            showAlert('该游戏不支持免费参与');
            return;
        }

        if (!studentId) {
            showAlert('请输入学号');
            return;
        }

        const count = getPlayCount(studentId);
        if (count >= MAX_PLAYS) {
            showAlert('今日次数已用完');
            return;
        }

        if (!incrementPlayCount(studentId)) {
            showAlert('今日次数已用完');
            return;
        }

        closeGameModal();
        window.open(`flappy.html?type=free&id=${encodeURIComponent(studentId)}`, '_blank');
        return;
    }

    if (playerType === 'paid') {
        const cfg = paidConfig[currentTarget] || paidConfig.flappy;
        document.getElementById('game-modal').classList.remove('active');
        showPayment(currentTarget, cfg.amount, cfg.description);
        return;
    }

    if (playerType === 'drink') {
        const target = currentTarget;
        document.getElementById('game-modal').classList.remove('active');
        const urls = {
            flappy: 'flappy.html?type=drink',
            dice: 'dice.html',
            scratch: 'scratch.html',
            wheel: 'wheel.html'
        };
        window.open(urls[target] || 'index.html', '_blank');
        currentTarget = '';
        return;
    }

    showAlert('请选择参与方式');
}

function showPayment(target, amount, description) {
    currentTarget = target;
    document.getElementById('payment-amount').textContent = '¥' + amount;
    document.getElementById('payment-hint').textContent = description;
    document.getElementById('payment-modal').classList.add('active');
}

function closePaymentModal() {
    document.getElementById('payment-modal').classList.remove('active');
    // Keep currentTarget so confirmPayment can still open the right game
}

function confirmPayment() {
    const urls = {
        'buy2get1': 'buy2get1.html',
        'groupbuy': 'groupbuy.html',
        'flashsale': 'flashsale.html',
        'dice': 'dice.html',
        'scratch': 'scratch.html',
        'wheel': 'wheel.html',
        'flappy': 'flappy.html?type=paid'
    };
    
    if (urls[currentTarget]) {
        window.open(urls[currentTarget], '_blank');
    }
    closePaymentModal();
    currentTarget = '';
}

function showAlert(message) {
    document.getElementById('alert-message').textContent = message;
    document.getElementById('alert-modal').classList.add('active');
}

function closeAlert() {
    document.getElementById('alert-modal').classList.remove('active');
}

document.addEventListener('DOMContentLoaded', function() {
    const studentIdInput = document.getElementById('game-student-id');
    if (studentIdInput) {
        studentIdInput.addEventListener('input', updateRemainingCount);
    }
});