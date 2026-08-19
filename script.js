/* =========================================================
   SUBSCRIPTION MANAGEMENT SYSTEM
   Main JavaScript File
========================================================= */


/* =========================================================
   DEFAULT SUBSCRIPTIONS
========================================================= */

const defaultSubscriptions = [
    {
        id: 1,
        name: "Netflix",
        category: "Entertainment",
        price: 649,
        cycle: "Monthly",
        date: "2026-08-25",
        status: "Active",
        description: "Premium entertainment streaming service."
    },

    {
        id: 2,
        name: "Spotify",
        category: "Music",
        price: 119,
        cycle: "Monthly",
        date: "2026-08-28",
        status: "Active",
        description: "Music and podcast streaming service."
    },

    {
        id: 3,
        name: "Amazon Prime",
        category: "Entertainment",
        price: 299,
        cycle: "Monthly",
        date: "2026-09-03",
        status: "Active",
        description: "Shopping, video and entertainment membership."
    },

    {
        id: 4,
        name: "YouTube Premium",
        category: "Entertainment",
        price: 149,
        cycle: "Monthly",
        date: "2026-09-08",
        status: "Active",
        description: "Ad-free YouTube and YouTube Music."
    },

    {
        id: 5,
        name: "Canva Pro",
        category: "Software",
        price: 500,
        cycle: "Monthly",
        date: "2026-09-12",
        status: "Active",
        description: "Professional graphic design platform."
    }
];


/* =========================================================
   LOCAL STORAGE
========================================================= */

function getSubscriptions() {

    let subscriptions =
        JSON.parse(localStorage.getItem("subscriptions"));

    if (!subscriptions) {

        localStorage.setItem(
            "subscriptions",
            JSON.stringify(defaultSubscriptions)
        );

        subscriptions = defaultSubscriptions;
    }

    return subscriptions;
}


function saveSubscriptions(data) {

    localStorage.setItem(
        "subscriptions",
        JSON.stringify(data)
    );
}


/* =========================================================
   SERVICE INITIAL
========================================================= */

function getServiceInitial(name) {

    if (!name) return "?";

    const words = name.trim().split(" ");

    if (words.length >= 2) {

        return (
            words[0].charAt(0) +
            words[1].charAt(0)
        ).toUpperCase();

    }

    return name.substring(0, 2).toUpperCase();
}


/* =========================================================
   FORMAT CURRENCY
========================================================= */

function formatCurrency(amount) {

    return "₹" + Number(amount).toLocaleString("en-IN");

}


/* =========================================================
   DASHBOARD
========================================================= */

function updateDashboard() {

    const subscriptions = getSubscriptions();

    const activeSubscriptions =
        subscriptions.filter(
            item => item.status === "Active"
        );

    const totalMonthly = activeSubscriptions.reduce(
        (total, item) => {

            if (item.cycle === "Yearly") {

                return total + Number(item.price) / 12;

            }

            return total + Number(item.price);

        },
        0
    );

    const yearlySpending = totalMonthly * 12;


    const totalElement =
        document.getElementById("totalSubscriptions");

    const monthlyElement =
        document.getElementById("monthlySpending");

    const yearlyElement =
        document.getElementById("yearlySpending");


    if (totalElement) {

        totalElement.textContent =
            activeSubscriptions.length;

    }


    if (monthlyElement) {

        monthlyElement.textContent =
            formatCurrency(Math.round(totalMonthly));

    }


    if (yearlyElement) {

        yearlyElement.textContent =
            formatCurrency(Math.round(yearlySpending));

    }


    updateUpcomingPayments(
        activeSubscriptions
    );

    renderDashboardSubscriptions(
        activeSubscriptions
    );

    updateCategoryChart(
        activeSubscriptions
    );
}


/* =========================================================
   UPCOMING PAYMENTS
========================================================= */

function updateUpcomingPayments(subscriptions) {

    const container =
        document.getElementById("upcomingList");

    const countElement =
        document.getElementById("upcomingPayments");

    if (!container) return;


    const today = new Date();

    const next30Days =
        new Date();

    next30Days.setDate(
        today.getDate() + 30
    );


    const upcoming =
        subscriptions
            .filter(item => {

                const paymentDate =
                    new Date(item.date);

                return (
                    paymentDate >= today &&
                    paymentDate <= next30Days
                );

            })
            .sort(
                (a, b) =>
                    new Date(a.date) -
                    new Date(b.date)
            );


    if (countElement) {

        countElement.textContent =
            upcoming.length;

    }


    if (upcoming.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                No upcoming payments.
            </div>
        `;

        return;
    }


    container.innerHTML =
        upcoming.slice(0, 5)
        .map(item => {

            const date =
                new Date(item.date);

            const day =
                String(date.getDate())
                    .padStart(2, "0");

            const month =
                date.toLocaleString(
                    "en-US",
                    { month: "short" }
                );

            return `
                <div class="upcoming-item">

                    <div class="date-box">
                        ${day}<br>${month}
                    </div>

                    <div class="upcoming-info">

                        <strong>${escapeHTML(item.name)}</strong>

                        <small>
                            ${escapeHTML(item.cycle)} payment
                        </small>

                    </div>

                    <div class="upcoming-price">
                        ${formatCurrency(item.price)}
                    </div>

                </div>
            `;

        })
        .join("");
}


/* =========================================================
   DASHBOARD SUBSCRIPTIONS
========================================================= */

function renderDashboardSubscriptions(
    subscriptions
) {

    const container =
        document.getElementById(
            "dashboardSubscriptions"
        );

    if (!container) return;


    if (subscriptions.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                No active subscriptions.
            </div>
        `;

        return;
    }


    container.innerHTML =
        subscriptions
            .slice(0, 5)
            .map(item => {

                return `
                    <div class="subscription-row">

                        <div class="service-info">

                            <div class="service-logo">
                                ${getServiceInitial(item.name)}
                            </div>

                            <div>
                                <div class="service-name">
                                    ${escapeHTML(item.name)}
                                </div>

                                <div class="service-category">
                                    ${escapeHTML(item.category)}
                                </div>
                            </div>

                        </div>

                        <div class="service-price">
                            ${formatCurrency(item.price)}
                            <small>/month</small>
                        </div>

                    </div>
                `;

            })
            .join("");
}


/* =========================================================
   CATEGORY CHART
========================================================= */

function updateCategoryChart(
    subscriptions
) {

    const categories = {
        Entertainment: 0,
        Music: 0,
        Software: 0,
        Education: 0
    };


    subscriptions.forEach(item => {

        if (
            categories[item.category]
            !== undefined
        ) {

            let monthlyPrice =
                Number(item.price);

            if (item.cycle === "Yearly") {

                monthlyPrice =
                    monthlyPrice / 12;

            }

            categories[item.category] +=
                monthlyPrice;
        }

    });


    const max =
        Math.max(
            ...Object.values(categories),
            1
        );


    Object.keys(categories)
        .forEach(category => {

            const key =
                category.toLowerCase();


            const amountElement =
                document.getElementById(
                    key + "Amount"
                );

            const barElement =
                document.getElementById(
                    key + "Bar"
                );


            if (amountElement) {

                amountElement.textContent =
                    formatCurrency(
                        Math.round(
                            categories[category]
                        )
                    );

            }


            if (barElement) {

                barElement.style.width =
                    (
                        categories[category] /
                        max *
                        100
                    ) + "%";

            }

        });
}


/* =========================================================
   SUBSCRIPTIONS PAGE
========================================================= */

function renderSubscriptions() {

    const container =
        document.getElementById(
            "subscriptionsContainer"
        );

    if (!container) return;


    let subscriptions =
        getSubscriptions();


    const searchInput =
        document.getElementById(
            "searchSubscription"
        );


    const categoryFilter =
        document.getElementById(
            "categoryFilter"
        );


    const search =
        searchInput
            ? searchInput.value
                .toLowerCase()
                .trim()
            : "";


    const category =
        categoryFilter
            ? categoryFilter.value
            : "all";


    subscriptions =
        subscriptions.filter(item => {

            const matchesSearch =
                item.name
                    .toLowerCase()
                    .includes(search);


            const matchesCategory =
                category === "all" ||
                item.category === category;


            return (
                matchesSearch &&
                matchesCategory
            );

        });


    if (subscriptions.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No subscriptions found</h3>
                <p>Try another search or add a new subscription.</p>
            </div>
        `;

        return;
    }


    container.innerHTML =
        subscriptions
            .map(item => {

                return `
                    <div class="subscription-card">

                        <div class="card-top">

                            <div class="card-service">

                                <div class="card-logo">
                                    ${getServiceInitial(item.name)}
                                </div>

                                <div>

                                    <h3>
                                        ${escapeHTML(item.name)}
                                    </h3>

                                    <p>
                                        ${escapeHTML(item.category)}
                                    </p>

                                </div>

                            </div>

                            <span class="status ${item.status.toLowerCase()}">
                                ${escapeHTML(item.status)}
                            </span>

                        </div>


                        <div class="card-price">

                            <strong>
                                ${formatCurrency(item.price)}
                            </strong>

                            <span>
                                /${item.cycle.toLowerCase()}
                            </span>

                        </div>


                        <div class="card-details">

                            <div class="detail-row">

                                <span>Next Payment</span>

                                <span>
                                    ${formatDate(item.date)}
                                </span>

                            </div>

                            <div class="detail-row">

                                <span>Billing Cycle</span>

                                <span>
                                    ${escapeHTML(item.cycle)}
                                </span>

                            </div>

                            <div class="detail-row">

                                <span>Description</span>

                                <span>
                                    ${escapeHTML(
                                        item.description || "No description"
                                    )}
                                </span>

                            </div>

                        </div>


                        <div class="card-actions">

                            <button
                                class="delete-btn"
                                onclick="deleteSubscription(${item.id})">

                                Delete

                            </button>

                        </div>

                    </div>
                `;

            })
            .join("");
}


/* =========================================================
   DELETE SUBSCRIPTION
========================================================= */

function deleteSubscription(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this subscription?"
        );


    if (!confirmDelete) return;


    let subscriptions =
        getSubscriptions();


    subscriptions =
        subscriptions.filter(
            item => item.id !== id
        );


    saveSubscriptions(subscriptions);


    renderSubscriptions();

    updateDashboard();

}


/* =========================================================
   ADD SUBSCRIPTION
========================================================= */

function setupSubscriptionForm() {

    const form =
        document.getElementById(
            "subscriptionForm"
        );

    if (!form) return;


    form.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            const name =
                document.getElementById(
                    "serviceName"
                ).value.trim();


            const category =
                document.getElementById(
                    "serviceCategory"
                ).value;


            const price =
                Number(
                    document.getElementById(
                        "servicePrice"
                    ).value
                );


            const cycle =
                document.getElementById(
                    "billingCycle"
                ).value;


            const date =
                document.getElementById(
                    "paymentDate"
                ).value;


            const status =
                document.getElementById(
                    "subscriptionStatus"
                ).value;


            const description =
                document.getElementById(
                    "serviceDescription"
                ).value.trim();


            const subscriptions =
                getSubscriptions();


            const newSubscription = {

                id: Date.now(),

                name: name,

                category: category,

                price: price,

                cycle: cycle,

                date: date,

                status: status,

                description:
                    description ||
                    "No description."

            };


            subscriptions.push(
                newSubscription
            );


            saveSubscriptions(
                subscriptions
            );


            alert(
                "Subscription added successfully!"
            );


            form.reset();


            window.location.href =
                "subscriptions.html";

        }
    );
}


/* =========================================================
   PAYMENT DATA
========================================================= */

const defaultPayments = [

    {
        service: "Netflix",
        date: "2026-07-25",
        method: "UPI",
        amount: 649,
        status: "Paid"
    },

    {
        service: "Spotify",
        date: "2026-07-28",
        method: "UPI",
        amount: 119,
        status: "Paid"
    },

    {
        service: "Amazon Prime",
        date: "2026-08-03",
        method: "Debit Card",
        amount: 299,
        status: "Paid"
    },

    {
        service: "YouTube Premium",
        date: "2026-08-08",
        method: "UPI",
        amount: 149,
        status: "Paid"
    },

    {
        service: "Canva Pro",
        date: "2026-08-12",
        method: "Debit Card",
        amount: 500,
        status: "Paid"
    }

];


function getPayments() {

    let payments =
        JSON.parse(
            localStorage.getItem(
                "payments"
            )
        );


    if (!payments) {

        localStorage.setItem(
            "payments",
            JSON.stringify(defaultPayments)
        );

        payments =
            defaultPayments;
    }


    return payments;
}


/* =========================================================
   PAYMENT PAGE
========================================================= */

function renderPayments() {

    const table =
        document.getElementById(
            "paymentTable"
        );

    if (!table) return;


    let payments =
        getPayments();


    const filter =
        document.getElementById(
            "paymentFilter"
        );


    const selected =
        filter
            ? filter.value
            : "all";


    if (selected !== "all") {

        payments =
            payments.filter(
                item =>
                    item.service === selected
            );

    }


    const paymentCount =
        document.getElementById(
            "paymentCount"
        );


    const totalPaid =
        document.getElementById(
            "totalPaid"
        );


    if (paymentCount) {

        paymentCount.textContent =
            payments.length;

    }


    if (totalPaid) {

        const total =
            payments.reduce(
                (sum, item) =>
                    sum + Number(item.amount),
                0
            );


        totalPaid.textContent =
            formatCurrency(total);

    }


    if (payments.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="5"
                    style="text-align:center;color:#8c95a9;padding:40px;">
                    No payment records found.
                <