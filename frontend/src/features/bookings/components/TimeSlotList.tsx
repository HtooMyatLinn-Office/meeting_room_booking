import type { SlotViewModel } from '../hooks/useBookingSlotSelection';

interface TimeSlotListProps {
  slots: SlotViewModel[];
  onSelect: (slot: SlotViewModel) => void;
}

export function TimeSlotList({ slots, onSelect }: TimeSlotListProps) {
  return (
    <div className="slot-scroll" role="listbox" aria-label="Available time slots">
      {slots.map((slot) => {
        const isBooked = slot.status === 'booked';
        const isUnavailable = slot.status === 'unavailable';
        const isSelected = slot.status === 'selected' || slot.status === 'error';
        return (
          <button
            key={slot.id}
            type="button"
            role="option"
            aria-selected={isSelected}
            disabled={isBooked || isUnavailable}
            className={`time-slot time-slot--${slot.status}`}
            onClick={() => onSelect(slot)}
          >
            <span className="time-slot__time">{slot.label}</span>
            <span className="time-slot__status">
              {isBooked ? 'Booked' : slot.statusLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
