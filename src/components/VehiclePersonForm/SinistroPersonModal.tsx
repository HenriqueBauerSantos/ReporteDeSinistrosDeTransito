import { createPortal } from "react-dom";
import { VehicleForm } from "./Index";
import type { Vehicle } from "../../model/Vehicle";
import type { Person } from "../../model/Person";

interface VehiclePersonModalProps {
    onSave: (vehicle: Vehicle, person: Person) => void;
    onCancel: () => void;
    initialVehicle?: Vehicle;
    initialPerson?: Person;
}

export const VehiclePersonModal = ({
    onSave,
    onCancel,
    initialVehicle,
    initialPerson,
}: VehiclePersonModalProps) => {
    return createPortal(
        <div className="modal-overlay">
            <div className="modal-content">
                <VehicleForm
                    onSave={onSave}
                    onCancel={onCancel}
                    initialVehicle={initialVehicle}
                    initialPerson={initialPerson}
                />
            </div>
        </div>,
        document.body
    );
};
