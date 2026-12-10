import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useParams, useNavigate } from "react-router-dom";
import "./Index.css";
import "../sinistroForm/FormLayout.css";
import { Person } from "../../model/Person";
import { Vehicle } from "../../model/Vehicle";
import { Accident } from "../../model/Accident";
import { AccidentAddress } from "../../model/AccidentAddress";
import { VehiclePersonManager } from "../VehiclePersonManager/Index";
import { Api, getApiErrorMessage, getApiResponseData, type CustomResponse } from "../../Services/Api";
import { MapSinistroApiToModel } from "../../mappers/SinistroMapper";
import type { ApiAccident } from "../../mappers/SinistroMapper";
import { VehiclePersonModal } from "../VehiclePersonForm/SinistroPersonModal";

/* Enums */
import { SinistroType, SinistroTypeLabel } from "../../enums/SinistroType";
import { RoadPavementType, RoadPavementTypeLabel } from "../../enums/RoadPavementType";
import { RoadType, RoadTypeLabel } from "../../enums/RoadType";
import { GroundType, GroundTypeLabel } from "../../enums/GroundType";
import { Weather, WeatherLabel } from "../../enums/Weather";
import { EnumSelect } from "../GeneralComponents/EnumSelect";
import { LoadingMessage } from "../LoadingMessage/Index";
import { MapAccidentToUpdate } from "../../Services/MapAccidentToUpdate";

/* Tipo do formulário */
type SinistroFormData = {
    date: string;
    injuredPeople: boolean;
    accidentRoad: string;
    accidentNumber: string;
    accidentAddressComplement: string;
    accidentCep: string;
    accidentDistrict: string;
    accidentCity: string;
    accidentState: string;
    accidentDescription: string;
    sinistroType: SinistroType;
    roadPavementType: RoadPavementType;
    roadType: RoadType;
    groundType: GroundType;
    weather: Weather;

};

export const SinistroEdit = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { register, handleSubmit, setValue, formState: { errors } } = useForm<SinistroFormData>();

    const [accidentAddress, setAccidentAddress] = useState<AccidentAddress | null>(null);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [persons, setPersons] = useState<Person[]>([]);
    const [loading, setLoading] = useState(true);

    const [showVehicleForm, setShowVehicleForm] = useState(false);
    const [editingVehicleIndex, setEditingVehicleIndex] = useState<number | null>(null);

    const vehicleBeingEdited = editingVehicleIndex === null ? undefined : vehicles[editingVehicleIndex];
    const personBeingEdited = editingVehicleIndex === null ? undefined : persons[editingVehicleIndex];

    const handleAddVehicle = () => {
        setEditingVehicleIndex(null);
        setShowVehicleForm(true);
    };

    const handleEditVehicle = (index: number) => {
        setEditingVehicleIndex(index);
        setShowVehicleForm(true);
    };

    const handleVehicleSave = (vehicle: Vehicle, person: Person) => {
        if (editingVehicleIndex === null) {
            setVehicles((currentVehicles) => [...currentVehicles, vehicle]);
            setPersons((currentPersons) => [...currentPersons, person]);
        } else {
            setVehicles((currentVehicles) => currentVehicles.map(
                (currentVehicle, index) => index === editingVehicleIndex ? vehicle : currentVehicle,
            ));
            setPersons((currentPersons) => currentPersons.map(
                (currentPerson, index) => index === editingVehicleIndex ? person : currentPerson,
            ));
        }

        setEditingVehicleIndex(null);
        setShowVehicleForm(false);
    };

    const handleVehicleCancel = () => {
        setEditingVehicleIndex(null);
        setShowVehicleForm(false);
    };

    /* Carregar dados existentes do sinistro */
    useEffect(() => {
        const fetchSinistro = async () => {
            try {
                const response = await Api.get<CustomResponse<ApiAccident>>(`/sinistros/${id}`);
                const sinistroData = getApiResponseData(response.data, "Erro ao consultar sinistro.");
                console.log("API sinistro:", sinistroData);
                const sinistro = MapSinistroApiToModel(sinistroData);


                // Preencher campos do formulário
                setValue("date", sinistro.date.split("T")[0]);
                setValue("injuredPeople", sinistro.injuredPeople);
                setValue("sinistroType", sinistro.sinistroType);
                setValue("roadPavementType", sinistro.roadPavementType);
                setValue("roadType", sinistro.roadType);
                setValue("groundType", sinistro.groundType);
                setValue("weather", sinistro.weather);
                setValue("accidentDescription", sinistro.sinistroDescription);

                // Pessoas e veículos
                setPersons(sinistro.peopleEnvolved ?? []);
                setVehicles(sinistro.vehiclesEnvolved ?? []);

                //Endereço
                setAccidentAddress(sinistro.sinistroAddress);

            } catch (err) {
                console.error("Erro ao buscar sinistro:", err);
                alert(getApiErrorMessage(err, "Erro ao carregar dados do sinistro."));
            } finally {
                setLoading(false);
            }
        };

        fetchSinistro();
    }, [id, setValue]);

    /* Envio do formulário */
    const onSubmit: SubmitHandler<SinistroFormData> = async (data) => {
        setLoading(true);
        try {
            const accident = new Accident(
                id ?? "",
                data.date,
                data.injuredPeople,
                data.sinistroType,
                data.roadPavementType,
                data.roadType,
                data.groundType,
                data.weather,
                persons,
                vehicles,
                accidentAddress!,
                data.accidentDescription
            );

            console.log("Acidente ID:", accident.id);
            const payload = MapAccidentToUpdate(accident);
            console.log("📤 Payload enviado:", payload);

            const response = await Api.put<CustomResponse<ApiAccident>>(`/sinistros/${id}`, payload);
            const updatedSinistro = getApiResponseData(response.data, "Erro ao atualizar sinistro.");
            console.log("✅ Sinistro atualizado:", updatedSinistro);
            alert("Sinistro atualizado com sucesso!");
            navigate(`/sinistros/${id}`);
        } catch (error) {
            console.error("Erro ao atualizar sinistro:", error);
            alert(getApiErrorMessage(error, "Erro ao atualizar o sinistro. Verifique os dados/API."));
        }
    };

    if (loading) return <LoadingMessage message="Carregando dados do sinistro..." />;

    return (
        <div className="edit-sinistro-container">
            <div className="stander-sinistro-header">
                <h2 className="page-title">Editar Sinistro</h2>

                <div className="btn-group">
                    <button onClick={() => navigate(-1)} className="btn-voltar">
                        ← Voltar
                    </button>
                </div>
            </div>

            <form className="sinistro-form-layout sinistro-edit-form" onSubmit={handleSubmit(onSubmit)}>
                <section className="sinistro-form-section" aria-labelledby="edit-accident-details">
                    <div className="sinistro-form-section-heading">
                        <span className="sinistro-form-step" aria-hidden="true">1</span>
                        <div>
                            <h2 id="edit-accident-details">Dados do sinistro</h2>
                            <p>Revise a data e as condições em que o ocorrido aconteceu.</p>
                        </div>
                    </div>
                    <div className="sinistro-form-fields">
                        <div className="form-group sinistro-field-span-4">
                            <label>Data:</label>
                            <input type="date" {...register("date", { required: true })} />
                            {errors.date && <span className="field-error">Data é obrigatória</span>}
                        </div>

                        <div className="form-group sinistro-field-span-4">
                            <label>Feridos:</label>
                            <select {...register("injuredPeople", { required: true })}>
                                <option value="false">Não</option>
                                <option value="true">Sim</option>
                            </select>
                        </div>

                        <div className="sinistro-field-span-4">
                            <EnumSelect<SinistroFormData, typeof SinistroType>
                                label="Tipo de Sinistro"
                                enumObj={SinistroType}
                                enumLabels={SinistroTypeLabel}
                                fieldName="sinistroType"
                                register={register}
                                errors={errors}
                            />
                        </div>

                        <div className="sinistro-field-span-4">
                            <EnumSelect<SinistroFormData, typeof RoadPavementType>
                                label="Pavimento"
                                enumObj={RoadPavementType}
                                enumLabels={RoadPavementTypeLabel}
                                fieldName="roadPavementType"
                                register={register}
                                errors={errors}
                            />
                        </div>

                        <div className="sinistro-field-span-4">
                            <EnumSelect<SinistroFormData, typeof RoadType>
                                label="Tipo de Via"
                                enumObj={RoadType}
                                enumLabels={RoadTypeLabel}
                                fieldName="roadType"
                                register={register}
                                errors={errors}
                            />
                        </div>

                        <div className="sinistro-field-span-4">
                            <EnumSelect<SinistroFormData, typeof GroundType>
                                label="Terreno"
                                enumObj={GroundType}
                                enumLabels={GroundTypeLabel}
                                fieldName="groundType"
                                register={register}
                                errors={errors}
                            />
                        </div>

                        <div className="sinistro-field-span-4">
                            <EnumSelect<SinistroFormData, typeof Weather>
                                label="Clima"
                                enumObj={Weather}
                                enumLabels={WeatherLabel}
                                fieldName="weather"
                                register={register}
                                errors={errors}
                            />
                        </div>
                    </div>
                </section>

                <section className="sinistro-form-section" aria-labelledby="edit-accident-description">
                    <div className="sinistro-form-section-heading">
                        <span className="sinistro-form-step" aria-hidden="true">2</span>
                        <div>
                            <h2 id="edit-accident-description">Descrição</h2>
                            <p>Atualize os detalhes relevantes do sinistro.</p>
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="edit-accident-description-input">Descrição:</label>
                        <textarea
                            id="edit-accident-description-input"
                            rows={4}
                            {...register("accidentDescription", { required: true })}
                        />
                    </div>
                </section>

                <div className="sinistro-form-section sinistro-form-vehicles">
                    <VehiclePersonManager
                        vehicles={vehicles}
                        persons={persons}
                        onChange={(newVehicles, newPersons) => {
                            setVehicles(newVehicles);
                            setPersons(newPersons);
                        }}
                        onAddVehicle={handleAddVehicle}
                        onEditVehicle={handleEditVehicle}
                    />
                </div>

                <div className="sinistro-form-actions">
                    <button type="submit">Salvar alterações</button>
                </div>
            </form>

            {/* Modal Vehicle - Portal */}
            {showVehicleForm && (
                <VehiclePersonModal
                    initialVehicle={vehicleBeingEdited}
                    initialPerson={personBeingEdited}
                    onSave={handleVehicleSave}
                    onCancel={handleVehicleCancel}
                />
            )}
        </div>
    );
};
