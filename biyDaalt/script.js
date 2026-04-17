
let activityMultipliers = {};
let workoutPlans = {};

fetch('advice.json')
    .then(res => res.json())
    .then(data => {
        activityMultipliers = data.activityMultipliers;
        workoutPlans = data.workoutPlans;
    })
    .catch(err => console.error(err));


function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelector('.mobile-menu-btn').addEventListener('click', function() {
    document.querySelector('.nav-links').classList.toggle('active');
});


fetch('membership.json')
  .then(res => res.json())
  .then(data => {
    const plans = data.membershipPlans;
    const pricingGrid = document.getElementById('pricingGrid');

    plans.forEach(plan => {
      const card = document.createElement('div');
      card.classList.add('pricing-card');
      if (plan.isFeatured) card.classList.add('featured');

      let featuresHTML = '';
      plan.features.forEach(f => {
        featuresHTML += `<li>${f}</li>`;
      });

      card.innerHTML = `
        ${plan.isFeatured ? '<div class="badge">АЛДАРТАЙ</div>' : ''}
        <h3>${plan.name}</h3>
        <div class="price">₮${plan.price_tg.toLocaleString()}</div>
        <div class="price-period">${plan.period}</div>
        <ul class="features-list">
          ${featuresHTML}
        </ul>
        <button class="btn" onclick="selectPlan('${plan.name}', ${plan.price_tg})">Сонгох</button>
      `;

      pricingGrid.appendChild(card);
    });
  })
  .catch(err => console.error(err));

let selectedPlanData = {
    name: '',
    price: 0
};

function selectPlan(planName, planPrice) {
    selectedPlanData.name = planName;
    selectedPlanData.price = planPrice;
    
    document.getElementById('selectedPlanName').textContent = planName + ' багц';
    document.getElementById('planPrice').textContent = '₮' + planPrice.toLocaleString();
    document.getElementById('totalPrice').textContent = '₮' + planPrice.toLocaleString();
    
    const modal = document.getElementById('paymentModal');
    modal.style.display = 'block';
    modal.scrollTop = 0;
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    modal.style.display = 'none';
}

function confirmPayment() {
    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    let paymentMethod = '';
    
    switch(selectedPayment.value) {
        case 'card':
            paymentMethod = 'Картаар';
            break;
        case 'qpay':
            paymentMethod = 'QPay-аар';
            break;
        case 'bank':
            paymentMethod = 'Банкны шилжүүлгээр';
            break;
        case 'cash':
            paymentMethod = 'Бэлэн мөнгөөр';
            break;
    }
    
    alert(`Баярлалаа!\n\n${selectedPlanData.name} багцыг ${paymentMethod} төлөх хүсэлт илгээгдлээ.\n\nҮнэ: ₮${selectedPlanData.price.toLocaleString()}\n\nМанай ажилтан тантай удахгүй холбогдох болно.`);
    closePaymentModal();
}

document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') closePaymentModal();
});

window.addEventListener('click', function(event) {
    const modal = document.getElementById('paymentModal');
    if (event.target === modal) closePaymentModal();
});

function calculateFitness() {
    const birthYear = parseInt(document.getElementById('birthYear').value);
    const currentYear = new Date().getFullYear();
    const age = currentYear - birthYear;

    const gender = document.querySelector('input[name="gender"]:checked').value;
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);
    const goal = document.getElementById('goal').value;
    const activity = document.getElementById('activity').value;

    const bmi = weight / ((height / 100) ** 2);

    let bmr = 0;
    if (gender === "male") {
        bmr = 88.36 + (13.4 * weight) + (4.8 * height) - (5.7 * age);
    } else {
        bmr = 447.6 + (9.2 * weight) + (3.1 * height) - (4.3 * age);
    }

    let dailyCalories = bmr * activityMultipliers[activity];
    if (goal === "lose") dailyCalories -= 300;
    if (goal === "gain") dailyCalories += 300;

    const protein = weight * 1.8;
    const fats = (dailyCalories * 0.25) / 9;
    const carbs = (dailyCalories - (protein * 4 + fats * 9)) / 4;

    document.getElementById('bmi').textContent = bmi.toFixed(1);
    document.getElementById('calories').textContent = Math.round(dailyCalories);
    document.getElementById('protein').textContent = Math.round(protein);
    document.getElementById('carbs').textContent = Math.round(carbs);
    document.getElementById('fats').textContent = Math.round(fats);
    document.getElementById('workout').textContent = workoutPlans[goal];

    document.getElementById('results').style.display = 'block';
}
