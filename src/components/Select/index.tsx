interface SelectProps {
    id: string;
    label: string;
    value: string;
    options: { value: string | number; label: string }[];
    error?: string;
    onChange: (value: string) => void;
}

export const Select = ({ id, label, value, options, error, onChange }: SelectProps) => {
    return (
        <div className="d-grid mb-2">
            <label htmlFor={id} className="form-label">{label}</label>
            <select
                id={id}
                className={`form-select ${error ? 'is-invalid' : ''}`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            >
                <option value="">Selecione...</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>
            {error && <div className="invalid-feedback">{error}</div>}
        </div>
    );
};