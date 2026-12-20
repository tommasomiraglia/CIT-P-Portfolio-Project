import { useMemo, useState } from 'react'
import { Dropdown, Form } from 'react-bootstrap'
import { COUNTRIES, findCountry, matchesCountry } from '../services/phoneNumber'

type CountryCodePickerProps = {
  // ISO code of the chosen country, for example "DK"
  value: string
  onChange: (iso: string) => void
  disabled?: boolean
}

// The calling-code button in front of the phone number. Tapping it opens the list of
// countries with a search box: type a country name, its two-letter code or its calling code.
function CountryCodePicker({ value, onChange, disabled }: CountryCodePickerProps) {
  const [query, setQuery] = useState('')
  const selected = findCountry(value)
  const visible = useMemo(
    () => COUNTRIES.filter((country) => matchesCountry(country, query)),
    [query],
  )

  return (
    <Dropdown
      onToggle={(open) => {
        if (!open) setQuery('')
      }}
    >
      <Dropdown.Toggle
        variant="outline-secondary"
        className="country-code-toggle"
        disabled={disabled}
        aria-label={`Country calling code: ${selected ? `${selected.name} +${selected.code}` : 'none'}`}
      >
        {selected ? `${selected.iso} +${selected.code}` : 'Code'}
      </Dropdown.Toggle>
      <Dropdown.Menu className="country-code-menu">
        <div className="px-2 pb-2">
          <Form.Control
            // Its own id: inside a Form.Group it would otherwise take the group's id, and the
            // group's label ("Phone number") would point here instead of at the number field
            id="country-code-search"
            size="sm"
            autoFocus
            placeholder="Search country or code"
            aria-label="Search country or calling code"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {visible.length === 0 && (
          <Dropdown.ItemText className="text-secondary small">No country found</Dropdown.ItemText>
        )}
        {visible.map((country) => (
          <Dropdown.Item
            key={country.iso}
            as="button"
            type="button"
            active={country.iso === value}
            onClick={() => onChange(country.iso)}
          >
            {country.name} <span className="text-secondary">+{country.code}</span>
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  )
}

export default CountryCodePicker
