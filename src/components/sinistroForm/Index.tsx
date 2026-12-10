import { useForm, type SubmitHandler } from "react-hook-form";
import { useState } from "react";
import "./Index.css";
import "./FormLayout.css";
import { Person } from "../../model/Person";
import { Vehicle } from "../../model/Vehicle";
import { Accident } from "../../model/Accident";
import { AccidentAddress } from "../../model/AccidentAddress";
import { MapPicker } from "../localization/SinistroMarker/MapPicker";
import { Api, getApiErrorMessage, getApiResponseData, type CustomResponse } from "../../Services/Api";
import { SinistroType, SinistroTypeLabel } from "../../enums/SinistroType";
import { RoadPavementType, RoadPavementTypeLabel } from "../../enums/RoadPavementType";
import { RoadType, RoadTypeLabel } from "../../enums/RoadType";
import { GroundType, GroundTypeLabel } from "../../enums/GroundType";
import { Weather, WeatherLabel } from "../../enums/Weather";
import { VehiclePersonManager } from "../VehiclePersonManager/Index";
import { mapAccidentToApi } from "../../Services/MapAccidentToApi";
import { v4 as uuidv4 } from "uuid";
import { EnumSelect } from "../GeneralComponents/EnumSelect";
import { VehiclePersonModal } from "../VehiclePersonForm/SinistroPersonModal";
import { useNavigate } from "react-router-dom";
import type { ApiAccident } from "../../mappers/SinistroMapper";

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

    latitude: number;
    longitude: number;
};

export const SinistroForm = () => {
    const { register, handleSubmit, setValue, formState: { errors } } = useForm<SinistroFormData>();
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [persons, setPersons] = useState<Person[]>([]);
    const navigate = useNavigate();

    const [lat, setLat] = useState<number | null>(null);
    const [lng, setLng] = useState<number | null>(null);

    // Modal Vehicle
    const [showVehicleForm, setShowVehicleForm] = useState(false);
    const [editingVehicleIndex, setEditingVehicleIndex] = useState<number | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);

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

    const handleLocationSelect = (latitude: number, longitude: number) => {
        setLat(latitude);
        setLng(longitude);
        setValue("latitude", latitude);
        setValue("longitude", longitude);
    };

    const onSubmit: SubmitHandler<SinistroFormData> = async (data) => {
        setApiError(null);
        try {
            const accidentAddress = new AccidentAddress(
                uuidv4(),
                data.accidentRoad,
                data.accidentNumber,
                data.accidentAddressComplement,
                data.accidentCep,
                data.accidentDistrict,
                data.accidentCity,
                data.accidentState,
                data.latitude,
                data.longitude
            );

            const accident = new Accident(
                "biacjain",
                data.date,
                data.injuredPeople,
                data.sinistroType,
                data.roadPavementType,
                data.roadType,
                data.groundType,
                data.weather,
                persons,
                vehicles,
                accidentAddress,
                data.accidentDescription
            );

            const payload = mapAccidentToApi(accident);
            console.log("📤 Payload enviado:", payload);

            const response = await Api.post<CustomResponse<ApiAccident>>("/sinistros", payload);
            const createdSinistro = getApiResponseData(response.data, "Erro ao cadastrar sinistro.");
            console.log("✅ Sinistro cadastrado:", createdSinistro);
            alert("Sinistro cadastrado com sucesso!");

            setVehicles([]);
            setPersons([]);
            navigate(`/sobre`);

        } catch (error) {
            console.error("Erro ao cadastrar sinistro:", error);
            setApiError(getApiErrorMessage(error, "Erro ao cadastrar sinistro. Verifique os dados/API."));
        }
    };

    return (
        <div className="sinistro-Form-component">
            <form className="app-container sinistro-form-layout sinistro-create-form" onSubmit={handleSubmit(onSubmit)}>
                <header className="sinistro-form-heading">
                    <span className="sinistro-form-eyebrow">Novo registro</span>
                    <h1>Registrar sinistro</h1>
                    <p>Preencha os dados do ocorrido e marque o local no mapa.</p>
                </header>

                {apiError && <p className="sinistro-form-error" role="alert">{apiError}</p>}

                <section className="sinistro-form-section" aria-labelledby="create-accident-details">
                    <div className="sinistro-form-section-heading">
                        <span className="sinistro-form-step" aria-hidden="true">1</span>
                        <div>
                            <h2 id="create-accident-details">Dados do sinistro</h2>
                            <p>Informe quando ocorreu e as condições da via.</p>
                        </div>
                    </div>
                    <div className="sinistro-form-fields">
                        <div className="form-group sinistro-field-span-4">
                            <label>Data:</label>
                            <input type="date" {...register("date", { required: true })} />
                            {errors.date && <span className="field-error">Data é obrigatória</span>}
                        </div>

                        <div className="form-group sinistro-field-span-4">
                            <label>Alguém ferido:</label>
                            <select {...register("injuredPeople", { setValueAs: (v) => v === "true" })}>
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

                <section className="sinistro-form-section" aria-labelledby="create-accident-address">
                    <div className="sinistro-form-section-heading">
                        <span className="sinistro-form-step" aria-hidden="true">2</span>
                        <div>
                            <h2 id="create-accident-address">Endereço do sinistro</h2>
                            <p>Preencha o endereço onde o ocorrido aconteceu.</p>
                        </div>
                    </div>
                    <div className="sinistro-form-fields">
                        <div className="form-group sinistro-field-span-6">
                            <label>Rua:</label>
                            <input type="text" {...register("accidentRoad", { required: true })} />
                            {errors.accidentRoad && <span className="field-error">Rua do sinistro é obrigatória</span>}
                        </div>

                        <div className="form-group sinistro-field-span-2">
                            <label>Número:</label>
                            <input type="text" {...register("accidentNumber", { required: true })} />
                            {errors.accidentNumber && <span className="field-error">Número do endereço é obrigatório</span>}
                        </div>

                        <div className="form-group sinistro-field-span-4">
                            <label>CEP:</label>
                            <input type="text" {...register("accidentCep", { required: true, minLength: 8 })} />
                            {errors.accidentCep?.type === "required" && <span className="field-error">CEP é obrigatório</span>}
                            {errors.accidentCep?.type === "minLength" && <span className="field-error">CEP deve ter 8 caracteres</span>}
                        </div>

                        <div className="form-group sinistro-field-span-4">
                            <label>Bairro:</label>
                            <input type="text" {...register("accidentDistrict", { required: true })} />
                            {errors.accidentDistrict && <span className="field-error">Bairro é obrigatório</span>}
                        </div>

                        <div className="form-group sinistro-field-span-4">
                            <label>Cidade:</label>
                            <input type="text" {...register("accidentCity", { required: true })} />
                            {errors.accidentCity && <span className="field-error">Cidade é obrigatória</span>}
                        </div>

                        <div className="form-group sinistro-field-span-4">
                            <label>Estado:</label>
                            <input type="text" {...register("accidentState", { required: true })} />
                            {errors.accidentState && <span className="field-error">Estado é obrigatório</span>}
                        </div>

                        <div className="form-group sinistro-field-span-12">
                            <label>Complemento:</label>
                            <input
                                type="text"
                                {...register("accidentAddressComplement")}
                                placeholder="Apartamento, referência ou outro complemento"
                            />
                        </div>
                    </div>
                </section>

                <section className="sinistro-form-section" aria-labelledby="create-accident-location">
                    <div className="sinistro-form-section-heading">
                        <span className="sinistro-form-step" aria-hidden="true">3</span>
                        <div>
                            <h2 id="create-accident-location">Localização</h2>
                            <p>Selecione no mapa o ponto aproximado do sinistro.</p>
                        </div>
                    </div>
                    <div className="sinistro-form-map">
                        <MapPicker onLocationSelect={handleLocationSelect} />
                        {lat !== null && lng !== null ? (
                            <p className="coordinates-readout">
                                Latitude: {lat.toFixed(6)}, Longitude: {lng.toFixed(6)}
                            </p>
                        ) : (
                            <p className="sinistro-form-hint">Clique no mapa para marcar o local.</p>
                        )}
                    </div>
                    <input type="hidden" {...register("latitude", { valueAsNumber: true, required: true })} />
                    <input type="hidden" {...register("longitude", { valueAsNumber: true })} />
                </section>

                <section className="sinistro-form-section" aria-labelledby="create-accident-description">
                    <div className="sinistro-form-section-heading">
                        <span className="sinistro-form-step" aria-hidden="true">4</span>
                        <div>
                            <h2 id="create-accident-description">Descrição</h2>
                            <p>Conte brevemente como o sinistro aconteceu.</p>
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="accident-description">Descrição do sinistro:</label>
                        <textarea
                            id="accident-description"
                            rows={4}
                            placeholder="Descreva as circunstâncias e outros detalhes relevantes."
                            {...register("accidentDescription", { required: true })}
                        />
                        {errors.accidentDescription && <span className="field-error">A descrição é obrigatória</span>}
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
                    <button type="submit">Cadastrar sinistro</button>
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
