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
        const isDisabled = slot.status === 'disabled';
        return (
          <button
            key={slot.id}
            type="button"
            role="option"
            aria-selected={slot.status === 'selected'}
            disabled={isBooked || isDisabled}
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
