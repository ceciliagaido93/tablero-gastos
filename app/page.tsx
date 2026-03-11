"use client";

import { useEffect, useMemo, useState } from "react";

type Income = {
  id: string;
  name: string;
  amount: number;
};

type Expense = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  method: string;
  account: string;
  type: "Fijo" | "Variable";
};

type RecurringExpense = {
  id: string;
  name: string;
  category: string;
  amount: number;
  method: string;
  account: string;
};

type CardItem = {
  id: string;
  name: string;
  closingDay: number;
  dueDay: number;
};

type Installment = {
  id: string;
  description: string;
  card: string;
  total: number;
  installments: number;
  firstMonth: string;
  monthlyAmount: number;
};

type AppData = {
  budget: number;
  monthlyGoal: number;
  incomes: Income[];
  expenses: Expense[];
  recurringExpenses: RecurringExpense[];
  cards: CardItem[];
  installments: Installment[];
};

const STORAGE_KEY = "tablero-gastos-ceci-v1";

const categories = [
  "Supermercado",
  "Hogar",
  "Servicios",
  "Auto y combustible",
  "Salidas",
  "Delivery y comidas",
  "Salud y farmacia",
  "Mascotas",
  "Regalos",
  "Indumentaria",
  "Suscripciones",
  "Impuestos y expensas",
  "Viajes",
  "Ahorro / inversión",
  "Otros",
];

const paymentMethods = [
  "Débito",
  "Crédito",
  "Efectivo",
  "Transferencia",
  "Mercado Pago",
];

const accountOptions = ["Hogar", "Personal", "Auto", "Tarjeta"];

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function monthKey(dateStr: string) {
  return (dateStr || "").slice(0, 7);
}

function monthLabel(key: string) {
  if (!key) return "";
  const [year, month] = key.split("-");
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
}

const initialData: AppData = {
  budget: 0,
  monthlyGoal: 0,
  incomes: [
    { id: uid(), name: "Sueldo Ceci", amount: 0 },
    { id: uid(), name: "Ingreso pareja", amount: 0 },
    { id: uid(), name: "Otros ingresos", amount: 0 },
  ],
  expenses: [],
  recurringExpenses: [
    {
      id: uid(),
      name: "Alquiler",
      category: "Hogar",
      amount: 1300000,
      method: "Transferencia",
      account: "Hogar",
    },
    {
      id: uid(),
      name: "Tarjetas (pago mensual aproximado)",
      category: "Otros",
      amount: 1500000,
      method: "Transferencia",
      account: "Tarjeta",
    },
    {
      id: uid(),
      name: "Luz y gas",
      category: "Servicios",
      amount: 350000,
      method: "Débito",
      account: "Hogar",
    },
    {
      id: uid(),
      name: "Comida base",
      category: "Supermercado",
      amount: 500000,
      method: "Débito",
      account: "Hogar",
    },
    {
      id: uid(),
      name: "Seguro auto",
      category: "Auto y combustible",
      amount: 193000,
      method: "Débito",
      account: "Auto",
    },
  ],
  cards: [
    { id: uid(), name: "Visa", closingDay: 20, dueDay: 10 },
    { id: uid(), name: "Mastercard", closingDay: 25, dueDay: 15 },
    { id: uid(), name: "Naranja", closingDay: 28, dueDay: 18 },
  ],
  installments: [],
};

export default function Page() {
  const [data, setData] = useState<AppData>(initialData);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const [expenseForm, setExpenseForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    category: "Supermercado",
    description: "",
    amount: "",
    method: "Débito",
    account: "Hogar",
    type: "Variable" as "Fijo" | "Variable",
  });

  const [incomeForm, setIncomeForm] = useState({
    name: "",
    amount: "",
  });

  const [recurringForm, setRecurringForm] = useState({
    name: "",
    category: "Servicios",
    amount: "",
    method: "Débito",
    account: "Hogar",
  });

  const [cardForm, setCardForm] = useState({
    name: "",
    closingDay: "",
    dueDay: "",
  });

  const [installmentForm, setInstallmentForm] = useState({
    description: "",
    card: "Visa",
    total: "",
    installments: "",
    firstMonth: new Date().toISOString().slice(0, 7),
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as AppData;
        setData(parsed);

        const months = (parsed.expenses || [])
          .map((e) => monthKey(e.date))
          .filter(Boolean)
          .sort()
          .reverse();

        if (months.length > 0) {
          setSelectedMonth(months[0]);
        }
      } catch (error) {
        console.error("No se pudieron cargar los datos", error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const availableMonths = useMemo(() => {
    const months = Array.from(
      new Set(data.expenses.map((e) => monthKey(e.date)).filter(Boolean))
    ).sort().reverse();

    return months.length > 0
      ? months
      : [new Date().toISOString().slice(0, 7)];
  }, [data.expenses]);

  const filteredExpenses = useMemo(() => {
    return data.expenses
      .filter((e) => monthKey(e.date) === selectedMonth)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.expenses, selectedMonth]);

  const totalIncome = useMemo(() => {
    return data.incomes.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [data.incomes]);

  const totalExpenses = useMemo(() => {
    return filteredExpenses.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );
  }, [filteredExpenses]);

  const fixedExpenses = useMemo(() => {
    return filteredExpenses
      .filter((item) => item.type === "Fijo")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [filteredExpenses]);

  const variableExpenses = useMemo(() => {
    return filteredExpenses
      .filter((item) => item.type === "Variable")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [filteredExpenses]);

  const cardExpenses = useMemo(() => {
    return filteredExpenses
      .filter((item) => item.method === "Crédito")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [filteredExpenses]);

  const totalFixedBase = useMemo(() => {
    return data.recurringExpenses.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );
  }, [data.recurringExpenses]);

  const categorySummary = useMemo(() => {
    const grouped: Record<string, number> = {};
    filteredExpenses.forEach((item) => {
      grouped[item.category] = (grouped[item.category] || 0) + Number(item.amount || 0);
    });

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredExpenses]);

  const accountSummary = useMemo(() => {
    const grouped: Record<string, number> = {};
    filteredExpenses.forEach((item) => {
      grouped[item.account] = (grouped[item.account] || 0) + Number(item.amount || 0);
    });

    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredExpenses]);

  const activeInstallmentsForMonth = useMemo(() => {
    return data.installments.filter((item) => {
      const start = new Date(`${item.firstMonth}-01T00:00:00`);
      const current = new Date(`${selectedMonth}-01T00:00:00`);
      const diffMonths =
        (current.getFullYear() - start.getFullYear()) * 12 +
        (current.getMonth() - start.getMonth());

      return diffMonths >= 0 && diffMonths < Number(item.installments);
    });
  }, [data.installments, selectedMonth]);

  const installmentMonthlyTotal = useMemo(() => {
    return activeInstallmentsForMonth.reduce(
      (sum, item) => sum + Number(item.monthlyAmount || 0),
      0
    );
  }, [activeInstallmentsForMonth]);

  const monthlyBalance = totalIncome - totalExpenses;
  const budgetLeft = Number(data.budget || 0) - totalExpenses;
  const goalLeft = Number(data.monthlyGoal || 0) - Math.max(monthlyBalance, 0);

  const householdSummary = useMemo(() => {
    return {
      income: totalIncome,
      fixedBase: totalFixedBase,
      variable: variableExpenses,
      cardCurrent: cardExpenses,
      installments: installmentMonthlyTotal,
      estimatedSaving:
        totalIncome - (totalFixedBase + variableExpenses + installmentMonthlyTotal),
    };
  }, [
    totalIncome,
    totalFixedBase,
    variableExpenses,
    cardExpenses,
    installmentMonthlyTotal,
  ]);

  function addExpense() {
    if (!expenseForm.date || !expenseForm.category || !expenseForm.amount) return;

    const newExpense: Expense = {
      id: uid(),
      date: expenseForm.date,
      category: expenseForm.category,
      description: expenseForm.description.trim(),
      amount: Number(expenseForm.amount),
      method: expenseForm.method,
      account: expenseForm.account,
      type: expenseForm.type,
    };

    setData((prev) => ({
      ...prev,
      expenses: [newExpense, ...prev.expenses],
    }));

    setSelectedMonth(monthKey(expenseForm.date));

    setExpenseForm({
      date: new Date().toISOString().slice(0, 10),
      category: "Supermercado",
      description: "",
      amount: "",
      method: "Débito",
      account: "Hogar",
      type: "Variable",
    });
  }

  function removeExpense(id: string) {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((item) => item.id !== id),
    }));
  }

  function addIncome() {
    if (!incomeForm.name || !incomeForm.amount) return;

    const newIncome: Income = {
      id: uid(),
      name: incomeForm.name.trim(),
      amount: Number(incomeForm.amount),
    };

    setData((prev) => ({
      ...prev,
      incomes: [...prev.incomes, newIncome],
    }));

    setIncomeForm({ name: "", amount: "" });
  }

  function updateIncome(id: string, field: "name" | "amount", value: string) {
    setData((prev) => ({
      ...prev,
      incomes: prev.incomes.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === "amount" ? Number(value || 0) : value,
            }
          : item
      ),
    }));
  }

  function removeIncome(id: string) {
    setData((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((item) => item.id !== id),
    }));
  }

  function addRecurringExpense() {
    if (!recurringForm.name || !recurringForm.amount) return;

    const newItem: RecurringExpense = {
      id: uid(),
      name: recurringForm.name.trim(),
      category: recurringForm.category,
      amount: Number(recurringForm.amount),
      method: recurringForm.method,
      account: recurringForm.account,
    };

    setData((prev) => ({
      ...prev,
      recurringExpenses: [...prev.recurringExpenses, newItem],
    }));

    setRecurringForm({
      name: "",
      category: "Servicios",
      amount: "",
      method: "Débito",
      account: "Hogar",
    });
  }

  function removeRecurringExpense(id: string) {
    setData((prev) => ({
      ...prev,
      recurringExpenses: prev.recurringExpenses.filter((item) => item.id !== id),
    }));
  }

  function loadRecurringToMonth() {
    const today = new Date();
    const [year, month] = selectedMonth.split("-");
    const baseDate = `${year}-${month}-${String(
      Math.min(today.getDate(), 28)
    ).padStart(2, "0")}`;

    const generated: Expense[] = data.recurringExpenses.map((item) => ({
      id: uid(),
      date: baseDate,
      category: item.category,
      description: item.name,
      amount: Number(item.amount),
      method: item.method,
      account: item.account,
      type: "Fijo",
    }));

    setData((prev) => ({
      ...prev,
      expenses: [...generated, ...prev.expenses],
    }));
  }

  function addCard() {
    if (!cardForm.name || !cardForm.closingDay || !cardForm.dueDay) return;

    const newCard: CardItem = {
      id: uid(),
      name: cardForm.name.trim(),
      closingDay: Number(cardForm.closingDay),
      dueDay: Number(cardForm.dueDay),
    };

    setData((prev) => ({
      ...prev,
      cards: [...prev.cards, newCard],
    }));

    setCardForm({
      name: "",
      closingDay: "",
      dueDay: "",
    });
  }

  function removeCard(id: string) {
    setData((prev) => ({
      ...prev,
      cards: prev.cards.filter((item) => item.id !== id),
    }));
  }

  function addInstallment() {
    if (
      !installmentForm.description ||
      !installmentForm.card ||
      !installmentForm.total ||
      !installmentForm.installments ||
      !installmentForm.firstMonth
    ) {
      return;
    }

    const total = Number(installmentForm.total);
    const installments = Number(installmentForm.installments);

    if (installments <= 0) return;

    const newInstallment: Installment = {
      id: uid(),
      description: installmentForm.description.trim(),
      card: installmentForm.card,
      total,
      installments,
      firstMonth: installmentForm.firstMonth,
      monthlyAmount: total / installments,
    };

    setData((prev) => ({
      ...prev,
      installments: [...prev.installments, newInstallment],
    }));

    setInstallmentForm({
      description: "",
      card: data.cards[0]?.name || "Visa",
      total: "",
      installments: "",
      firstMonth: new Date().toISOString().slice(0, 7),
    });
  }

  function removeInstallment(id: string) {
    setData((prev) => ({
      ...prev,
      installments: prev.installments.filter((item) => item.id !== id),
    }));
  }

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Tablero de gastos</h1>
            <p style={styles.subtitle}>
              Panel simple para registrar gastos, controlar el presupuesto mensual
              y entender rápidamente en qué se va el dinero del hogar.
            </p>
          </div>

          <div style={styles.monthBox}>
            <label style={styles.label}>Mes</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={styles.select}
            >
              {availableMonths.map((month) => (
                <option key={month} value={month}>
                  {monthLabel(month)}
                </option>
              ))}
            </select>
          </div>
        </header>

        <section style={styles.summaryGrid}>
          <Card title="Ingresos totales" value={formatCurrency(totalIncome)} />
          <Card title="Gastos del mes" value={formatCurrency(totalExpenses)} />
          <Card
            title="Saldo mensual"
            value={formatCurrency(monthlyBalance)}
            valueColor={monthlyBalance >= 0 ? "#0f766e" : "#dc2626"}
          />
          <Card
            title="Consumo con tarjeta"
            value={formatCurrency(cardExpenses)}
          />
          <Card
            title="Cuotas activas del mes"
            value={formatCurrency(installmentMonthlyTotal)}
          />
        </section>

        <section style={styles.summaryGrid}>
          <div style={styles.panel}>
            <h3 style={styles.panelTitle}>Presupuesto mensual</h3>
            <input
              type="number"
              value={data.budget}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  budget: Number(e.target.value || 0),
                }))
              }
              style={styles.input}
              placeholder="Ej: 1500000"
            />
            <p
              style={{
                ...styles.helperText,
                color: budgetLeft >= 0 ? "#0f766e" : "#dc2626",
              }}
            >
              Restante: {formatCurrency(budgetLeft)}
            </p>
          </div>

          <div style={styles.panel}>
            <h3 style={styles.panelTitle}>Meta de ahorro</h3>
            <input
              type="number"
              value={data.monthlyGoal}
              onChange={(e) =>
                setData((prev) => ({
                  ...prev,
                  monthlyGoal: Number(e.target.value || 0),
                }))
              }
              style={styles.input}
              placeholder="Ej: 500000"
            />
            <p
              style={{
                ...styles.helperText,
                color: goalLeft <= 0 ? "#0f766e" : "#a16207",
              }}
            >
              {goalLeft <= 0
                ? "Meta cumplida"
                : `Te faltan ${formatCurrency(goalLeft)}`}
            </p>
          </div>
        </section>

        <section style={styles.twoCols}>
          <div style={styles.leftCol}>
            <div style={styles.panel}>
              <h2 style={styles.sectionTitle}>Cargar gasto</h2>

              <div style={styles.formGrid2}>
                <div>
                  <label style={styles.label}>Fecha</label>
                  <input
                    type="date"
                    value={expenseForm.date}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    style={styles.input}
                  />
                </div>

                <div>
                  <label style={styles.label}>Categoría</label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    style={styles.select}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={styles.label}>Descripción</label>
                <input
                  value={expenseForm.description}
                  onChange={(e) =>
                    setExpenseForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  style={styles.input}
                  placeholder="Ej: compra del súper"
                />
              </div>

              <div style={styles.formGrid2}>
                <div>
                  <label style={styles.label}>Monto</label>
                  <input
                    type="number"
                    value={expenseForm.amount}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        amount: e.target.value,
                      }))
                    }
                    style={styles.input}
                    placeholder="Ej: 45000"
                  />
                </div>

                <div>
                  <label style={styles.label}>Medio de pago</label>
                  <select
                    value={expenseForm.method}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        method: e.target.value,
                      }))
                    }
                    style={styles.select}
                  >
                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={styles.formGrid2}>
                <div>
                  <label style={styles.label}>Cuenta</label>
                  <select
                    value={expenseForm.account}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        account: e.target.value,
                      }))
                    }
                    style={styles.select}
                  >
                    {accountOptions.map((acc) => (
                      <option key={acc} value={acc}>
                        {acc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={styles.label}>Tipo de gasto</label>
                  <select
                    value={expenseForm.type}
                    onChange={(e) =>
                      setExpenseForm((prev) => ({
                        ...prev,
                        type: e.target.value as "Fijo" | "Variable",
                      }))
                    }
                    style={styles.select}
                  >
                    <option value="Fijo">Fijo</option>
                    <option value="Variable">Variable</option>
                  </select>
                </div>
              </div>

              <button onClick={addExpense} style={styles.primaryButton}>
                Agregar gasto
              </button>
            </div>

            <div style={styles.panel}>
              <h2 style={styles.sectionTitle}>Ingresos fijos</h2>

              <div style={styles.stack}>
                {data.incomes.map((item) => (
                  <div key={item.id} style={styles.rowCard}>
                    <input
                      value={item.name}
                      onChange={(e) =>
                        updateIncome(item.id, "name", e.target.value)
                      }
                      style={styles.input}
                    />
                    <input
                      type="number"
                      value={item.amount}
                      onChange={(e) =>
                        updateIncome(item.id, "amount", e.target.value)
                      }
                      style={styles.input}
                    />
                    <button
                      onClick={() => removeIncome(item.id)}
                      style={styles.deleteButton}
                    >
                      Eliminar
                    </button>
                  </div>
                ))}

                <div style={styles.rowCardDashed}>
                  <input
                    placeholder="Nombre del ingreso"
                    value={incomeForm.name}
                    onChange={(e) =>
                      setIncomeForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    style={styles.input}
                  />
                  <input
                    type="number"
                    placeholder="Monto"
                    value={incomeForm.amount}
                    onChange={(e) =>
                      setIncomeForm((prev) => ({
                        ...prev,
                        amount: e.target.value,
                      }))
                    }
                    style={styles.input}
                  />
                  <button onClick={addIncome} style={styles.secondaryButton}>
                    Agregar
                  </button>
                </div>
              </div>
            </div>

            <div style={styles.panel}>
              <h2 style={styles.sectionTitle}>Gastos fijos mensuales</h2>

              <div style={styles.stack}>
                {data.recurringExpenses.map((item) => (
                  <div key={item.id} style={styles.listItem}>
                    <div>
                      <strong>{item.name}</strong>
                      <div style={styles.smallMuted}>
                        {item.category} · {item.account} · {item.method}
                      </div>
                    </div>
                    <div>{formatCurrency(item.amount)}</div>
                    <button
                      onClick={() => removeRecurringExpense(item.id)}
                      style={styles.deleteButton}
                    >
                      Eliminar
                    </button>
                  </div>
                ))}

                <div style={styles.boxDashed}>
                  <input
                    placeholder="Nombre del gasto fijo"
                    value={recurringForm.name}
                    onChange={(e) =>
                      setRecurringForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    style={styles.input}
                  />

                  <div style={styles.formGrid2}>
                    <select
                      value={recurringForm.category}
                      onChange={(e) =>
                        setRecurringForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      style={styles.select}
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      placeholder="Monto"
                      value={recurringForm.amount}
                      onChange={(e) =>
                        setRecurringForm((prev) => ({
                          ...prev,
                          amount: e.target.value,
                        }))
                      }
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.formGrid2}>
                    <select
                      value={recurringForm.method}
                      onChange={(e) =>
                        setRecurringForm((prev) => ({
                          ...prev,
                          method: e.target.value,
                        }))
                      }
                      style={styles.select}
                    >
                      {paymentMethods.map((method) => (
                        <option key={method} value={method}>
                          {method}
                        </option>
                      ))}
                    </select>

                    <select
                      value={recurringForm.account}
                      onChange={(e) =>
                        setRecurringForm((prev) => ({
                          ...prev,
                          account: e.target.value,
                        }))
                      }
                      style={styles.select}
                    >
                      {accountOptions.map((acc) => (
                        <option key={acc} value={acc}>
                          {acc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={styles.buttonRow}>
                    <button
                      onClick={addRecurringExpense}
                      style={styles.secondaryButton}
                    >
                      Agregar fijo
                    </button>
                    <button
                      onClick={loadRecurringToMonth}
                      style={styles.primaryButton}
                    >
                      Cargar fijos al mes
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div style={styles.panel}>
              <h2 style={styles.sectionTitle}>Tarjetas y vencimientos</h2>

              <div style={styles.stack}>
                {data.cards.map((item) => (
                  <div key={item.id} style={styles.listItem}>
                    <div>
                      <strong>{item.name}</strong>
                    </div>
                    <div style={styles.smallMuted}>Cierre: día {item.closingDay}</div>
                    <div style={styles.smallMuted}>Vence: día {item.dueDay}</div>
                    <button
                      onClick={() => removeCard(item.id)}
                      style={styles.deleteButton}
                    >
                      Eliminar
                    </button>
                  </div>
                ))}

                <div style={styles.rowCardDashed}>
                  <input
                    placeholder="Nombre de la tarjeta"
                    value={cardForm.name}
                    onChange={(e) =>
                      setCardForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    style={styles.input}
                  />
                  <input
                    type="number"
                    placeholder="Cierre"
                    value={cardForm.closingDay}
                    onChange={(e) =>
                      setCardForm((prev) => ({
                        ...prev,
                        closingDay: e.target.value,
                      }))
                    }
                    style={styles.input}
                  />
                  <input
                    type="number"
                    placeholder="Vencimiento"
                    value={cardForm.dueDay}
                    onChange={(e) =>
                      setCardForm((prev) => ({
                        ...prev,
                        dueDay: e.target.value,
                      }))
                    }
                    style={styles.input}
                  />
                  <button onClick={addCard} style={styles.secondaryButton}>
                    Agregar
                  </button>
                </div>
              </div>
            </div>

            <div style={styles.panel}>
              <h2 style={styles.sectionTitle}>Compras en cuotas</h2>

              <div style={styles.stack}>
                {data.installments.length === 0 ? (
                  <p style={styles.smallMuted}>
                    Todavía no cargaste compras en cuotas.
                  </p>
                ) : (
                  data.installments.map((item) => (
                    <div key={item.id} style={styles.listItem}>
                      <div>
                        <strong>{item.description}</strong>
                        <div style={styles.smallMuted}>
                          {item.card} · desde {monthLabel(item.firstMonth)}
                        </div>
                      </div>
                      <div>{item.installments} cuotas</div>
                      <div>{formatCurrency(item.total)}</div>
                      <div>{formatCurrency(item.monthlyAmount)}/mes</div>
                      <button
                        onClick={() => removeInstallment(item.id)}
                        style={styles.deleteButton}
                      >
                        Eliminar
                      </button>
                    </div>
                  ))
                )}

                <div style={styles.boxDashed}>
                  <input
                    placeholder="Descripción de la compra"
                    value={installmentForm.description}
                    onChange={(e) =>
                      setInstallmentForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    style={styles.input}
                  />

                  <div style={styles.formGrid2}>
                    <select
                      value={installmentForm.card}
                      onChange={(e) =>
                        setInstallmentForm((prev) => ({
                          ...prev,
                          card: e.target.value,
                        }))
                      }
                      style={styles.select}
                    >
                      {data.cards.map((card) => (
                        <option key={card.id} value={card.name}>
                          {card.name}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      placeholder="Monto total"
                      value={installmentForm.total}
                      onChange={(e) =>
                        setInstallmentForm((prev) => ({
                          ...prev,
                          total: e.target.value,
                        }))
                      }
                      style={styles.input}
                    />
                  </div>

                  <div style={styles.formGrid2}>
                    <input
                      type="number"
                      placeholder="Cantidad de cuotas"
                      value={installmentForm.installments}
                      onChange={(e) =>
                        setInstallmentForm((prev) => ({
                          ...prev,
                          installments: e.target.value,
                        }))
                      }
                      style={styles.input}
                    />

                    <input
                      type="month"
                      value={installmentForm.firstMonth}
                      onChange={(e) =>
                        setInstallmentForm((prev) => ({
                          ...prev,
                          firstMonth: e.target.value,
                        }))
                      }
                      style={styles.input}
                    />
                  </div>

                  <button onClick={addInstallment} style={styles.primaryButton}>
                    Agregar compra en cuotas
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div style={styles.rightCol}>
            <div style={styles.panel}>
              <h2 style={styles.sectionTitle}>
                Resumen visual de {monthLabel(selectedMonth)}
              </h2>

              <div style={styles.kpiGrid}>
                <MiniBox label="Gastos fijos" value={formatCurrency(fixedExpenses)} />
                <MiniBox
                  label="Gastos variables"
                  value={formatCurrency(variableExpenses)}
                />
                <MiniBox
                  label="Ahorro posible"
                  value={formatCurrency(monthlyBalance)}
                  color={monthlyBalance >= 0 ? "#0f766e" : "#dc2626"}
                />
                <MiniBox
                  label="Cuotas activas"
                  value={formatCurrency(installmentMonthlyTotal)}
                />
              </div>

              <div style={styles.columns2}>
                <div>
                  <h3 style={styles.subsectionTitle}>Por categoría</h3>
                  {categorySummary.length === 0 ? (
                    <p style={styles.smallMuted}>
                      Todavía no cargaste gastos en este mes.
                    </p>
                  ) : (
                    categorySummary.map((item) => (
                      <div key={item.name} style={styles.summaryRow}>
                        <span>{item.name}</span>
                        <strong>{formatCurrency(item.value)}</strong>
                      </div>
                    ))
                  )}
                </div>

                <div>
                  <h3 style={styles.subsectionTitle}>Por cuenta</h3>
                  {accountSummary.length === 0 ? (
                    <p style={styles.smallMuted}>
                      Todavía no cargaste movimientos en este mes.
                    </p>
                  ) : (
                    accountSummary.map((item) => (
                      <div key={item.name} style={styles.summaryRow}>
                        <span>{item.name}</span>
                        <strong>{formatCurrency(item.value)}</strong>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div style={styles.panel}>
              <h2 style={styles.sectionTitle}>Panel del hogar</h2>

              <div style={styles.kpiGrid}>
                <MiniBox
                  label="Ingresos del hogar"
                  value={formatCurrency(householdSummary.income)}
                />
                <MiniBox
                  label="Base fija mensual"
                  value={formatCurrency(householdSummary.fixedBase)}
                />
                <MiniBox
                  label="Variables del mes"
                  value={formatCurrency(householdSummary.variable)}
                />
                <MiniBox
                  label="Tarjeta del mes"
                  value={formatCurrency(householdSummary.cardCurrent)}
                />
                <MiniBox
                  label="Cuotas del mes"
                  value={formatCurrency(householdSummary.installments)}
                />
                <MiniBox
                  label="Ahorro estimado"
                  value={formatCurrency(householdSummary.estimatedSaving)}
                  color={
                    householdSummary.estimatedSaving >= 0 ? "#0f766e" : "#dc2626"
                  }
                />
              </div>
            </div>

            <div style={styles.panel}>
              <h2 style={styles.sectionTitle}>Detalle de gastos</h2>

              <div style={styles.stack}>
                {filteredExpenses.length === 0 ? (
                  <p style={styles.smallMuted}>No hay gastos cargados para este mes.</p>
                ) : (
                  filteredExpenses.map((item) => (
                    <div key={item.id} style={styles.expenseItem}>
                      <div style={styles.expenseDate}>
                        {new Date(item.date).toLocaleDateString("es-AR")}
                      </div>

                      <div style={styles.expenseMain}>
                        <strong>
                          {item.description || "Sin descripción"}
                        </strong>
                        <div style={styles.smallMuted}>
                          {item.category} · {item.account} · {item.type}
                        </div>
                      </div>

                      <div>{item.method}</div>
                      <div style={{ fontWeight: 700 }}>
                        {formatCurrency(item.amount)}
                      </div>

                      <button
                        onClick={() => removeExpense(item.id)}
                        style={styles.deleteButton}
                      >
                        Eliminar
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function Card({
  title,
  value,
  valueColor,
}: {
  title: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div style={styles.card}>
      <div style={styles.cardTitle}>{title}</div>
      <div style={{ ...styles.cardValue, color: valueColor || "#111827" }}>
        {value}
      </div>
    </div>
  );
}

function MiniBox({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div style={styles.miniBox}>
      <div style={styles.miniLabel}>{label}</div>
      <div style={{ ...styles.miniValue, color: color || "#111827" }}>{value}</div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    padding: "24px",
    fontFamily: "Arial, sans-serif",
    color: "#111827",
  },
  container: {
    maxWidth: "1400px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "24px",
  },
  title: {
    margin: 0,
    fontSize: "36px",
  },
  subtitle: {
    marginTop: "8px",
    color: "#4b5563",
    maxWidth: "800px",
    lineHeight: 1.5,
  },
  monthBox: {
    minWidth: "250px",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginBottom: "16px",
  },
  card: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    padding: "20px",
  },
  cardTitle: {
    fontSize: "14px",
    color: "#6b7280",
  },
  cardValue: {
    marginTop: "10px",
    fontSize: "28px",
    fontWeight: 700,
  },
  panel: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    padding: "20px",
  },
  panelTitle: {
    margin: "0 0 12px 0",
    fontSize: "18px",
  },
  sectionTitle: {
    margin: "0 0 16px 0",
    fontSize: "24px",
  },
  subsectionTitle: {
    margin: "0 0 12px 0",
    fontSize: "18px",
  },
  helperText: {
    marginTop: "10px",
    fontWeight: 700,
  },
  label: {
    display: "block",
    marginBottom: "6px",
    fontSize: "14px",
    color: "#374151",
  },
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
    boxSizing: "border-box",
    marginBottom: "12px",
  },
  select: {
    width: "100%",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
    boxSizing: "border-box",
    marginBottom: "12px",
    background: "#fff",
  },
  primaryButton: {
    background: "#111827",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "12px 16px",
    cursor: "pointer",
    fontWeight: 700,
  },
  secondaryButton: {
    background: "#ffffff",
    color: "#111827",
    border: "1px solid #d1d5db",
    borderRadius: "10px",
    padding: "12px 16px",
    cursor: "pointer",
    fontWeight: 700,
  },
  deleteButton: {
    background: "#ffffff",
    color: "#b91c1c",
    border: "1px solid #fecaca",
    borderRadius: "10px",
    padding: "10px 14px",
    cursor: "pointer",
  },
  twoCols: {
    display: "grid",
    gridTemplateColumns: "1.1fr 1fr",
    gap: "16px",
    alignItems: "start",
  },
  leftCol: {
    display: "grid",
    gap: "16px",
  },
  rightCol: {
    display: "grid",
    gap: "16px",
  },
  formGrid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  stack: {
    display: "grid",
    gap: "12px",
  },
  rowCard: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr auto",
    gap: "12px",
    alignItems: "center",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "12px",
  },
  rowCardDashed: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr auto auto",
    gap: "12px",
    alignItems: "center",
    border: "1px dashed #cbd5e1",
    borderRadius: "12px",
    padding: "12px",
  },
  listItem: {
    display: "grid",
    gridTemplateColumns: "1.6fr auto auto auto",
    gap: "12px",
    alignItems: "center",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "12px",
  },
  boxDashed: {
    border: "1px dashed #cbd5e1",
    borderRadius: "12px",
    padding: "12px",
  },
  buttonRow: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
  },
  miniBox: {
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "14px",
  },
  miniLabel: {
    fontSize: "14px",
    color: "#6b7280",
  },
  miniValue: {
    marginTop: "8px",
    fontWeight: 700,
    fontSize: "20px",
  },
  columns2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginTop: "18px",
  },
  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "10px 12px",
    marginBottom: "8px",
  },
  expenseItem: {
    display: "grid",
    gridTemplateColumns: "120px 1fr 120px 140px auto",
    gap: "12px",
    alignItems: "center",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "12px",
  },
  expenseDate: {
    color: "#6b7280",
    fontSize: "14px",
  },
  expenseMain: {
    minWidth: 0,
  },
  smallMuted: {
    color: "#6b7280",
    fontSize: "14px",
    marginTop: "4px",
  },
};
