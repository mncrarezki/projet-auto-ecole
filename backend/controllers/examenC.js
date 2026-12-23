const examenModel = require("../models/examenM");

const affecterEleveExamen = async(req,res)=>{
    //Recuperer les données du front
    try {
        const{
            date_exam,
            type_examen,
            lieu,
            id_creneau,
            id_eleve
        }=req.body;
        //Envoyer les valeurs au model
        await examenModel.affecterEleveExamen(
         date_exam,
            type_examen,
            lieu,
            id_creneau,
            id_eleve    
    )
     res.status(200).json({
            message:"Affectation ajoutée"
        });

        
    } catch (error) {
        res.status(500).json({message:"Erreur du serveur"});
        
    }

}


const deleteAffectation = async(req,res)=>{
    try {
        const{
            id_eleve,
            date_exam
        }=req.body;

        //MAJ de la BDD

        await examenModel.deleteAffectation(id_eleve,date_exam)

        res.status(200).json({
            message:"Affectation supprimée"
        });

       
    } catch (error) {
        res.status(500).json({message:"Erreur du serveur"});
        
    }
}

module.exports={affecterEleveExamen,
                deleteAffectation};