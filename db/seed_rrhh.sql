-- RFID 911 — importacion de personal del sistema SistemaRRHH (RRHH)
-- Fuente: CrearBase.sql (106 empleados, 20 unidades administrativas)
-- Re-ejecutable: IDs fijos + ON CONFLICT DO UPDATE.
-- No modifica las 5 areas ni las puertas del seed de demostracion.
-- Ejecutar: node scripts/apply-sql.mjs db/seed_rrhh.sql

-- Resumen de areas:
--   Direccion Zonal de Operaciones: 80 empleados
--   Direccion Zonal de Tecnologia y Soporte: 5 empleados
--   Administrativo: 21 empleados
--   Instituciones Externas: 0 empleados

-- Areas nuevas (Operaciones y Tecnologia conservan su nombre del RRHH;
-- el resto de direcciones se agrupan en Administrativo; Instituciones Externas queda vacia).
insert into areas (id, code, name, is_active)
values
  ('088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'AREA-RRHH-OPE', 'Direccion Zonal de Operaciones', true),
  ('e2ec0847-bf6b-51f8-aa47-7d8bfee2688e', 'AREA-RRHH-TEC', 'Direccion Zonal de Tecnologia y Soporte', true),
  ('9b79a3f1-4336-5332-93f9-5c4f2375058f', 'AREA-RRHH-ADM', 'Administrativo', true),
  ('64b22d0d-9767-5a06-bd67-160cf71f2337', 'AREA-RRHH-EXT', 'Instituciones Externas', true)
on conflict (id) do update set code = excluded.code, name = excluded.name, is_active = true;

-- Empleados: employee_number = cedula, job_title = cargo, department = unidad de origen.
insert into employees (id, employee_number, full_name, job_title, department, area_id, access_scope, email, is_active)
values
  ('15e5086e-64b2-52d9-b408-7ae15fba78b0', '1803071131', 'Gladys Elizabeth Aguilar Bustos', 'GUARDALMACEN ZONAL', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'gladys.aguilar@ecu911.gob.ec', true),
  ('dbb97fe1-5b06-567a-aac6-1139c56b142b', '1803120094', 'Sonnia Fernanda Alban Navarro', 'ANALISTA DE OPERACIONES ZONAL II', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'sonnia.alban@ecu911.gob.ec', true),
  ('0cb6e7c6-51cc-5f91-87be-ad07fbdde5b4', '1804580528', 'Javier Ivan Altamirano Ortiz', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'javier.altamirano@ecu911.gob.ec', true),
  ('b2f3f494-2d9f-5041-93cd-997ddfc92dcb', '1803262466', 'Lidia Jimena Altamirano Proaño', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'lidia.altamirano@ecu911.gob.ec', true),
  ('82abcf95-a09d-5ec6-8f8b-6be115459f2c', '1802610574', 'Veronica Del Carmen Alvarez Freire', 'ANALISTA DE OPERACIONES ZONAL I', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'veronica.alvarez@ecu911.gob.ec', true),
  ('ed9dd80c-a995-5378-84a7-3d523f871f85', '1803248895', 'Mario Fernando Avila Zurita', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'mario.avila@ecu911.gob.ec', true),
  ('13aa06f4-8a85-561a-aac8-f2362665508f', '0502394075', 'Alex Hernan Balladares Rubio', 'ANALISTA DE OPERACIONES ZONAL I', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'alex.balladares@ecu911.gob.ec', true),
  ('cc0a2d51-c018-5095-982f-ba34670b3e11', '0201569589', 'Edgar Arturo Calero Vargas', 'ANALISTA GEOESTADISTICO ZONAL', 'DIRECCION ZONAL DE ESTADISTICA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'edgar.calero@ecu911.gob.ec', true),
  ('9b7e255b-8651-545e-97aa-f9699acab7d2', '1803281144', 'Israel Sebastian Cardenas Alvarez', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'israel.cardenas@ecu911.gob.ec', true),
  ('1e463439-1764-5269-9037-a0413b241704', '1804557609', 'Eileen Alejandra Cardenas Cobo', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'eileen.cardenas@ecu911.gob.ec', true),
  ('cb624c1c-1493-5773-801a-402e25419d35', '1707049159', 'Carmen Del Rocio Cardenas Navarrete', 'AUXILIAR DE SERVICIOS GENERALES', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'carmen.cardenas@ecu911.gob.ec', true),
  ('05cac53c-4cab-507d-b58f-0d89bcebd28e', '1804191102', 'Maria Alexandra Carrasco Infante', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'maria.carrasco@ecu911.gob.ec', true),
  ('6c272872-c4f4-547e-a034-f9b3e2bf03c5', '0503800492', 'Sandra Estefania Chaluisa Candelejo', 'ANALISTA DE RECURSOS HUMANOS ZONAL', 'DIRECCION ZONAL DE RECURSOS HUMANOS', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'sandra.chaluisa@ecu911.gob.ec', true),
  ('6e46b387-56ae-5b9e-abb1-ecd568f8d4f6', '1803018579', 'Carlos Santiago Cherres Carrillo', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'carlos.cherres@ecu911.gob.ec', true),
  ('4dc01ea9-de8c-527d-a20f-0ae8333447ee', '1600454878', 'Luis Ivan Chulde Bonilla', 'DIRECTOR ZONAL DE TECNOLOGIA Y SOPORTE', 'DIRECCION ZONAL DE TECNOLOGIA Y SOPORTE', 'e2ec0847-bf6b-51f8-aa47-7d8bfee2688e', 'all', 'luis.chulde@ecu911.gob.ec', true),
  ('6d7d4165-f299-54c0-a242-55a38175908a', '1802571594', 'Luis Enrique Condo Llori', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'luis.condo@ecu911.gob.ec', true),
  ('07396c8f-bd36-5968-9ed2-474897ebd80b', '1718218082', 'Katerine Rebeca Correa Torres', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'katerine.correa@ecu911.gob.ec', true),
  ('33131ba2-cf4e-5d05-b29a-411cf85e1989', '1804162095', 'Edisson Guillermo Davila Merino', 'ANALISTA DE OPERACIONES ZONAL I', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'edisson.davila@ecu911.gob.ec', true),
  ('a2d8ebdf-002a-5225-a476-89131473e5cc', '0503250342', 'Sandra Paulina Estrella Changalombo', 'ESPECIALISTA FINANCIERO ZONAL', 'DIRECCION ZONAL FINANCIERA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'sandra.estrella@ecu911.gob.ec', true),
  ('8fc2128b-e491-5b29-8111-2b9bce9833ca', '1803841061', 'Maria Fernanda Fernandez Macias', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'mariafernanda.fernandez@ecu911.gob.ec', true),
  ('d2d0d136-0ec2-543f-b972-6ec02ecf1780', '1803995461', 'Maria Belen Fernandez Macias', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'maria.fernandez@ecu911.gob.ec', true),
  ('f4804703-7723-534f-bee0-f691f1d06bd6', '1803747128', 'Victoria Cleopatra Fonseca Villena', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'victoria.fonseca@ecu911.gob.ec', true),
  ('ace3946f-fe0e-5d4f-a8f3-9b578033d0a1', '1803289907', 'Cesar Augusto Fuentes Acosta', 'ANALISTA DE OPERACIONES ZONAL I', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'cesar.fuentes@ecu911.gob.ec', true),
  ('e2a3eda6-fec4-5c43-a66c-48818fe813ab', '1802841617', 'Gloria Veronica Gamboa Gamboa', 'ANALISTA DE TESORERIA ZONAL', 'DIRECCION ZONAL FINANCIERA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'gloria.gamboa@ecu911.gob.ec', true),
  ('59372484-9180-5883-85a3-8cea604cba47', '1803613155', 'Monica Paulina Garces Veloz', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'monica.garces@ecu911.gob.ec', true),
  ('bbbe59c2-61a6-50eb-9f87-2b5231114ec0', '1803754926', 'Robert Mauricio Garces Veloz', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'roberth.garces@ecu911.gob.ec', true),
  ('408fb40f-1d4a-54da-8693-d33463f9dec3', '0603165556', 'Christian Mauricio Grijalva Carrillo', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'christian.grijalva@ecu911.gob.ec', true),
  ('317899d7-2fe9-5e0d-bb1d-57511d858d68', '0703799247', 'Edwin Fabricio Guajala Cajiao', 'ANALISTA DE SOPORTE ZONAL', 'DIRECCION ZONAL DE TECNOLOGIA Y SOPORTE', 'e2ec0847-bf6b-51f8-aa47-7d8bfee2688e', 'all', 'edwin.guajala@ecu911.gob.ec', true),
  ('667a0581-a401-5215-81bf-c9aedf7354ac', '1803580123', 'Maria Fernanda Guanoluisa Garcia', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'maria.guanoluisa@ecu911.gob.ec', true),
  ('a56afa95-5bec-5900-a629-fd0bd147eb88', '0918444282', 'Sherlock Alexander Gonzalez Rivera', 'DIRECTOR ZONAL DE OPERACIONES', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'sherlock.gonzalez@ecu911.gob.ec', true),
  ('38727b23-a38a-5cfa-8437-b071a34080e3', '1803822673', 'Carlos Oswaldo Gutierrez Haro', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'carlos.gutierrez@ecu911.gob.ec', true),
  ('d3e07b6a-2721-5173-9d55-ff0e07310c36', '1805403407', 'Genesis Salome Haro Avila', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'genesis.haro@ecu911.gob.ec', true),
  ('a5f4b476-5dcb-5d74-b33a-44e1a104c66b', '0502690076', 'Luis Danilo Heredia Noroña', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'luis.heredi@ecu911.gob.ec', true),
  ('52a19a4a-cb25-5f6a-b7c4-5fb05d7ceadc', '1313811471', 'Francisco Daniel Holguin Morrillo', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'francisco.holguin@ecu911.gob.ec', true),
  ('cc897ca6-b6e6-5532-9002-d8975d371432', '1802888949', 'Vanessa Elizabeth Iza Lucero', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'vanessa.iza@ecu911.gob.ec', true),
  ('478a132a-b86a-5f23-9528-60d9da4e98ef', '1803133121', 'Christian Rafael Jacome Santos', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'christian.jacome@ecu911.gob.ec', true),
  ('3860336f-a74b-5e07-b6e9-0b0c3ed034e2', '1803538600', 'Ernesto Daniel Jaramillo Herdoiza', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'ernesto.jaramillo@ecu911.gob.ec', true),
  ('544525ac-7cf4-5ef0-9c35-8f5b6c6f8d6c', '1714971403', 'Freddy Vladimir Jimenez Moposita', 'ANALISTA DE SOPORTE ZONAL', 'DIRECCION ZONAL DE TECNOLOGIA Y SOPORTE', 'e2ec0847-bf6b-51f8-aa47-7d8bfee2688e', 'all', 'freddy.jimenez@ecu911.gob.ec', true),
  ('60f8b171-75a4-517d-aedb-fd0a5a6e791b', '1721194346', 'Camilo Cesar Jinez Ortiz', 'ANALISTA DE OPERACIONES ZONAL I', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'camilo.jinez@ecu911.gob.ec', true),
  ('0e2be9fe-8455-5744-bc2a-e77b76bc1d51', '1803701463', 'Mauro Patricio Leon Jurado', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'mauro.leon@ecu911.gob.ec', true),
  ('0895bfc1-afea-5c7d-9fed-0a5bb532ffc3', '1802475762', 'Marco Antonio Lescano Leon', 'ANALISTA DE OPERACIONES ZONAL I', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'marco.lescano@ecu911.gob.ec', true),
  ('3265514d-c027-55af-8245-35aa3868179a', '1804290367', 'Lorena Amparo Llugsha Muquinche', 'ESPECIALISTA DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'lorena.llugsha@ecu911.gob.ec', true),
  ('72a6bec5-b54d-5d42-9501-99373a798023', '1802856425', 'Lenin Fabricio Lopez Villa', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'lenin.lopez@ecu911.gob.ec', true),
  ('224fed8b-a951-5e84-a4f0-68eaf7b90318', '1803319597', 'Jenny Maribel Lozada Andrade', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'jenny.lozada@ecu911.gob.ec', true),
  ('3c400f32-761f-5f71-8e5b-de564f182f83', '1803686722', 'Neptali Rosendo Lozada Andrade', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'neptali.lozada@ecu911.gob.ec', true),
  ('421ed79f-1d5c-539d-9b40-0013143a2dcd', '1801682913', 'Joyce De Lourdes Mancero Espinoza', 'COORDINADORA ZONAL', 'COORDINACION ZONAL', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'joyce.mancero@ecu911.gob.ec', true),
  ('3864bb09-e8eb-5239-9a06-e262aa721533', '0924963879', 'Ana Lucia Martinez Perez', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'ana.martinez@ecu911.gob.ec', true),
  ('a9384fd2-e28c-5618-a4a6-aed4fe432e54', '1803609534', 'Luis Armando Matzabalin Moreta', 'AUXILIAR DE SERVICIOS GENERALES', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'luis.matzabalin@ecu911.gob.ec', true),
  ('775bb556-4301-5ea3-bdc4-36b635d72c34', '1803596103', 'Andrea Marisabel Mayorga Urrutia', 'ESPECIALISTA DE ADQUISICIONES ZONAL', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'andrea.mayorga@ecu911.gob.ec', true),
  ('378f46a9-9cf1-527d-af28-73c4b7dfaa29', '1801593771', 'Christian Omar Medina Jimenez', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'christian.medina@ecu911.gob.ec', true),
  ('190ffecc-b289-50e4-b8af-8afc695dc315', '1720933280', 'Anthony David Mendieta Velez', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'anthony.mendieta@ecu911.gob.ec', true),
  ('5c673cce-4a07-5f50-a823-b1bf30abb845', '1803543287', 'Wilson Roberto Miranda Salas', 'ESPECIALISTA DE SERVICIOS INSTITUCIONALES ZONAL', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'wilson.miranda@ecu911.gob.ec', true),
  ('46913294-e7fc-5c0d-a7e4-2bb57d7c1f14', '1804201570', 'Diego David Montero Ortiz', 'TECNICO DE MANTENIMIENTO', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'diego.montero@ecu911.gob.ec', true),
  ('a633610a-ff68-5be9-b68f-8e5444aba53b', '1804282497', 'Ricardo Andres Mora Mariño', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'ricardo.mora@ecu911.gob.ec', true),
  ('c17ebeb1-1b86-5148-980b-d54d26a3029a', '0504370222', 'Danner Leonardo Morales Brito', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'danner.morales@ecu911.gob.ec', true),
  ('3113f2b9-adbc-59a4-b0ce-cb3024808706', '0704286913', 'Sheyla Catherine Moreno Quito', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'sheyla.moreno@ecu911.gob.ec', true),
  ('5430d5b3-a370-5ebb-aa92-ca5aa4b6270a', '1804120705', 'Jorge Fernando Moya Prieto', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'jorge.moya@ecu911.gob.ec', true),
  ('009847f2-89f7-50e3-a870-602277edbbc9', '0502508138', 'Jessica Alexandra Mullo Osorio', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'jessica.mullo@ecu911.gob.ec', true),
  ('7a9601fd-a1b9-5f4f-b3f7-40449838f3bc', '1600301095', 'Sandra Jaqueline Muñoz Mesias', 'ANALISTA DE OPERACIONES ZONAL II', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'sandra.munoz@ecu911.gob.ec', true),
  ('fd541575-ddb7-5c40-875a-2dcae72cf9d0', '1803120458', 'Mayra Elizabeth Navas Oyasa', 'SECRETARIA ZONAL', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'mayra.navas@ecu911.gob.ec', true),
  ('9723afc8-86e2-571c-a244-cb1f65473b5a', '1803384039', 'Silvia Paola Naranjo Urbina', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'silvia.naranjo@ecu911.gob.ec  ', true),
  ('55463b1a-58ef-550b-8341-d8be99e2519b', '1803232022', 'Jose Roberto Nieto Meza', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'jose.nieto@ecu911.gob.ec', true),
  ('bfbbb27c-45a4-5ceb-b4ab-bd8dc95103f0', '0503268245', 'Maria Cristina Nuñez Nuñez', 'ANALISTA DE OPERACIONES ZONAL II', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'maria.nunez@ecu911.gob.ec', true),
  ('83153860-1986-553a-a7d0-4429e2d36ce5', '1804612420', 'Gabriela Elizabeth Nuñez Moyolema', 'ANALISTA DE PLANIFICACION Y GESTION ESTRATEGICA ZONAL', 'DIRECCION ZONAL DE PLANIFICACION Y GESTION ESTRATEGICA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'gabriela.nunez@ecu911.gob.ec', true),
  ('d8535fe7-364e-53b6-8f25-5ce093c9f0e5', '0502298698', 'Monica Janeth Osorio Bastidas', 'ANALISTA DE TECNOLOGIA ZONAL', 'DIRECCION ZONAL DE TECNOLOGIA Y SOPORTE', 'e2ec0847-bf6b-51f8-aa47-7d8bfee2688e', 'all', 'monica.osorio@ecu911.gob.ec', true),
  ('158cafb4-bd62-5c6b-809b-8da04d935cfd', '0603464280', 'Maria Cristina Palmay Lopez', 'ESPECIALISTA DE TECNOLOGIA Y SOPORTE ZONAL', 'DIRECCION ZONAL DE TECNOLOGIA Y SOPORTE', 'e2ec0847-bf6b-51f8-aa47-7d8bfee2688e', 'all', 'maria.palmay@ecu911.gob.ec', true),
  ('13004ce2-6fa0-56a3-8321-9de2dfebdedb', '1805436720', 'Luis Francisco Palacio Viteri', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'luis.palacio@ecu911.gob.ec', true),
  ('0bef14e2-9e94-5d20-9c1d-ff135ef57525', '1803481652', 'Luis Homero Paucar Chimborazo', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'luis.paucar@ecu911.gob.ec', true),
  ('69d50374-f97a-50dc-995e-0ada127a3722', '1803088572', 'Christian Andres Pazmiño Intriago', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'christian.pazmino@ecu911.gob.ec', true),
  ('ba7d74aa-52a5-5a23-a072-406b2d004ba7', '0202131439', 'Nelson Antonio Pendolema Carangui', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'nelson.pendolema@ecu911.gob.ec', true),
  ('4a1c6acd-405f-535c-a00a-816fbd3b5961', '1802907525', 'Roberto Carlos Pinto Gallo', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'roberto.pinto@ecu911.gob.ec', true),
  ('d72323d4-9bc5-5a27-9ed0-db61c8f96708', '1721075263', 'Jose Luis Polo Carrillo', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'jose.polo@ecu911.gob.ec', true),
  ('12d1d760-d964-5ea7-ba53-c3b54ac8b002', '1715297550', 'Edison Fernando Ponce Molina', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'edison.ponce@ecu911.gob.ec', true),
  ('5f685a46-ac86-5a59-a968-452726f975b8', '1803570819', 'Sanddy Joconda Pulgar Toapanta', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'sanddy.pulgar@ecu911.gob.ec', true),
  ('059cf5a1-7aca-5918-8eac-52031459ad38', '1805420716', 'Dennis Javier Quispe Chiliquinga', 'ANALISTA DE OPERACIONES ZONAL I', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'dennis.quispe@ecu911.gob.ec', true),
  ('748666c2-dfad-5a80-8273-385bf36bcae4', '1804151049', 'Nelly Silvana Quishpe Quispe', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'nelly.quishpe@ecu911.gob.ec', true),
  ('6f04a61c-cccf-5e1c-b727-a171395aeea4', '1850806280', 'Christian Omar Ramos Velastegui', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'christian.ramos@ecu911.gob.ec', true),
  ('48ceb326-0cfb-554c-8999-bd0d24e7cbf7', '1804482816', 'Miguel Angel Remache Chicaiza', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'miguel.remache@ecu911.gob.ec', true),
  ('db5d9561-b7c7-54b8-96bd-e70298047416', '1803796661', 'Christian Alberto Robalino Cardenas', 'ANALISTA DE OPERACIONES ZONAL I', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'christian.robalino@ecu911.gob.ec', true),
  ('67241557-aacb-594a-9646-c4ee42434bc3', '1803653706', 'Jose Luis Rodriguez Criollo', 'ANALISTA DE VINCULACION CON LA COMUNIDAD ZONAL', 'DIRECCION ZONAL DE COMUNICACION SOCIAL', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'joseluis.rodriguez@ecu911.gob.ec', true),
  ('fff0be0b-d1e6-5261-9414-45c852a6be6e', '1804467759', 'Diana Carolina Rodriguez Guambo', 'ANALISTA DE CONTABILIDAD ZONAL', 'DIRECCION ZONAL FINANCIERA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'diana.rodriguez@ecu911.gob.ec', true),
  ('e28c5a0e-2099-5e06-8b86-ec3f00855395', '1600517237', 'Johana Lizbeth Romero Aldas', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'johana.romero@ecu911.gob.ec', true),
  ('8f40b214-b2b2-52ba-9280-17974faa59c2', '1803980539', 'Welington Enrique Ruiz Zurita', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'welington.ruiz@ecu911.gob.ec', true),
  ('c547bfc0-1092-5d32-8f86-bd8858262226', '1805188867', 'Marcos David Sanchez Pazmiño', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'marcos.sanchez@ecu911.gob.ec', true),
  ('fef2fa79-0438-5591-bb53-efc61d22add4', '1804646113', 'Diego Manuel Sanchez Torres', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'diegomanuel.sanchez@ecu911.gob.ec', true),
  ('b288b022-9730-5643-96df-1d7c2d8d92db', '1804457727', 'Diego Israel Sanguil Navarrete', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'diego.sanguil@ecu911.gob.ec', true),
  ('e3892b6a-f1ab-5ad4-a185-97eef52ba597', '1802204717', 'Silvia Patricia Santana Mayorga', 'TECNICO DE SERVICIOS INSTITUCIONALES ZONAL', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'silvia.santana@ecu911.gob.ec', true),
  ('1161a7d2-ae13-5a02-9643-b70e13dc5c79', '1803677416', 'Jose Dario Santander Guerrero', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'jose.santander@ecu911.gob.ec', true),
  ('06a95fbb-fd58-594a-8a57-303d2b36b430', '1203458821', 'Boris Orlando Santillan Cifuentes', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'boris.santillan@ecu911.gob.ec', true),
  ('3207dd5b-7a46-51d1-a176-4e5e93c23eab', '1600553570', 'Gissela De Las Mercedes Segura Jurado', 'ESPECIALISTA DE RECURSOS HUMANOS ZONAL', 'DIRECCION ZONAL DE RECURSOS HUMANOS', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'gissela.segura@ecu911.gob.ec', true),
  ('f6d6ff34-7a37-54ed-b508-0455b74e4164', '1804535589', 'Christian Rafael Silva Chimborazo', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'christian.silva@ecu911.gob.ec', true),
  ('b2ca2eb4-05b7-5f3d-9198-d09edf24aa92', '1311106411', 'Walter David Sornoza Loor', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'walter.sornoza@ecu911.gob.ec', true),
  ('1c3b43c8-5412-5012-bff3-db5655a74962', '1803934627', 'Israel Gonzalo Timbe Gallo', 'ANALISTA DE ADQUISICIONES ZONAL', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'israel.timbe@ecu911.gob.ec', true),
  ('72a6cf99-fc34-561d-835c-2ce353993c2b', '1803766250', 'Angel Santiago Tixilema Marino', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'santiago.tixilema@ecu911.gob.ec', true),
  ('ec1a0e58-2f8d-5422-8eef-cc8eea21b431', '1804009981', 'Paul Santiago Toapaxi Guanopatin', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'paul.toapaxi@ecu911.gob.ec', true),
  ('cf8809b2-9b28-5b46-b118-e65798b3711b', '1804035028', 'Lucia Elena Trujillo Culqui', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'lucia.trujillo@ecu911.gob.ec', true),
  ('025709da-79a6-5312-bf18-5ebbef4c7f6d', '1803296142', 'Danilo Fabricio Ubilluz Cabrera', 'CHOFER', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'danilo.ubilluz@ecu911.gob.ec', true),
  ('3ac4eeb9-2ce1-54c3-b0ce-8d68a2d3be54', '1805002183', 'Ines Patricia Vallejo Guerrero', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'ines.vallejo@ecu911.gob.ec', true),
  ('57691eee-c48a-5b3a-9074-873061fd9e93', '0603621764', 'Milton Eduardo Vallejo Carrillo', 'ESPECIALISTA DE SEGURIDAD Y SALUD OCUPACIONAL ZONAL', 'DIRECCION ZONAL DE RECURSOS HUMANOS', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'milton.vallejo@ecu911.gob.ec', true),
  ('ba2912fa-9473-57a4-bba0-602898682cf9', '1850483742', 'Alison Gissela Velasco Cortes', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'alison.velasco@ecu911.gob.ec', true),
  ('9558061e-9808-5f8c-87f3-aacac05dd8db', '1804648085', 'Myriam Fernanda Villacis Gamboa', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'myriam.villacis@ecu911.gob.ec', true),
  ('b46ca552-e32c-5b30-9723-ce6193e5b6dc', '1803340221', 'Juan Marciano Villacres Sanchez', 'CONDUCTOR ADMINISTRATIVO', 'DIRECCION ZONAL ADMINISTRATIVA', '9b79a3f1-4336-5332-93f9-5c4f2375058f', 'area', 'juan.villacres@ecu911.gob.ec', true),
  ('23d66431-d9ac-5244-9a05-a51b8ce3ac0b', '1803322195', 'Napoleon Wilfrido Villegas Noboa', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'napoleon.villegas@ecu911.gob.ec', true),
  ('696c5d14-7e77-548b-bb14-6bf43a924c7b', '1805109954', 'Alison Nicol Yucailla Yanzapanta', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'alison.yucailla@ecu911.gob.ec', true),
  ('39da0666-7620-5168-81ba-d9d891929fd2', '1803364080', 'Andres Javier Zaldumbide Ubilluz', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'andres.zaldumbide@ecu911.gob.ec', true),
  ('7e0b2569-2a50-5a27-b7b2-fc28d0f51459', '0603803719', 'Byron Medardo Zurita Asqui', 'EVALUADOR DE OPERACIONES ZONAL', 'DIRECCION ZONAL DE OPERACIONES', '088ad9f6-dac7-5af0-b32e-7add36c35d3d', 'area', 'byron.zurita@ecu911.gob.ec', true)
on conflict (id) do update set
  employee_number = excluded.employee_number,
  full_name = excluded.full_name,
  job_title = excluded.job_title,
  department = excluded.department,
  area_id = excluded.area_id,
  access_scope = excluded.access_scope,
  email = excluded.email;

-- Verificacion:
-- select a.name as area, count(*) as empleados from employees e join areas a on a.id = e.area_id group by a.name order by a.name;
