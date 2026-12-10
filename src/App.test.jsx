import { render, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import App from './App';
import rootReducer from './reducers';

const rates = {
  USD: { code: 'USD', name: 'Dólar/Real', ask: '5.00' },
  EUR: { code: 'EUR', name: 'Euro/Real', ask: '6.00' },
  USDT: { code: 'USD', name: 'Dólar turismo/Real', ask: '5.10' },
};

test('demo login, expense creation/conversion, editing and deletion work with mocked exchange rates', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = vi.fn().mockResolvedValue({ json: async () => rates });
  try {
    const store = createStore(rootReducer, applyMiddleware(thunk));
    render(<Provider store={ store }><MemoryRouter><App /></MemoryRouter></Provider>);
    const login = screen.getByText('Entrar');
    expect(login).toBeDisabled();
    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'demo@example.invalid' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'demo123' } });
    expect(login).not.toBeDisabled();
    fireEvent.click(login);
    expect(await screen.findByTestId('email-field')).toHaveTextContent('demo@example.invalid');
    await waitFor(() => expect(store.getState().wallet.currencies).toEqual(['USD', 'EUR']));
    fireEvent.change(screen.getByTestId('value-input'), { target: { value: '10' } });
    fireEvent.change(screen.getByTestId('description-input'), { target: { value: 'Despesa sintética' } });
    fireEvent.click(screen.getByText(/Adicionar despesa/i));
    await waitFor(() => expect(screen.getByTestId('total-field')).toHaveTextContent('50.000'));
    expect(screen.getByText('Despesa sintética')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('edit-btn'));
    const editValue = screen.getByLabelText('Adicione o Valor da Despesa:');
    fireEvent.change(editValue, { target: { value: '20' } });
    fireEvent.click(within(editValue.closest('form')).getByRole('button', { name: 'Editar despesa' }));
    await waitFor(() => expect(screen.getByTestId('total-field')).toHaveTextContent('100.000'));
    fireEvent.click(screen.getByTestId('delete-btn'));
    expect(screen.getByTestId('total-field')).toHaveTextContent('0.000');
    expect(store.getState().wallet.expenses).toEqual([]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test('demo login rejects malformed email and short password before any request', () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = vi.fn();
  try {
    const store = createStore(rootReducer, applyMiddleware(thunk));
    render(<Provider store={ store }><MemoryRouter><App /></MemoryRouter></Provider>);
    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'invalid-email' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'demo123' } });
    expect(screen.getByText('Entrar')).toBeDisabled();
    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'demo@example.invalid' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: '123' } });
    expect(screen.getByText('Entrar')).toBeDisabled();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  } finally { globalThis.fetch = originalFetch; }
});
